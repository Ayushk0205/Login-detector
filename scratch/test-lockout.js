const axios = require("axios");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// Parse .env manually to get MONGODB_URI
const envPath = path.join(__dirname, "../.env");
let MONGODB_URI = "mongodb://localhost:27017/login-detector";
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const match = envContent.match(/^MONGODB_URI=(.+)$/m);
  if (match && match[1]) {
    MONGODB_URI = match[1].trim();
  }
}

const BASE_URL = "http://localhost:3000/api/auth";

// Define schemas so we can verify and modify fields directly in DB
const UserSchema = new mongoose.Schema({
  email: String,
  loginAttempts: Number,
  lockUntil: Date
}, { collection: "users" });

const User = mongoose.models.User || mongoose.model("User", UserSchema);

const AlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  logId: mongoose.Schema.Types.ObjectId,
  type: String,
  riskScore: Number,
  resolved: Boolean
}, { collection: "alerts" });

const Alert = mongoose.models.Alert || mongoose.model("Alert", AlertSchema);

async function runTests() {
  console.log("==================================================");
  console.log("🛡️  SecGuard AI Login Lockout Verification Suite");
  console.log("==================================================\n");

  // Connect to DB
  console.log(`Connecting to MongoDB...`);
  await mongoose.connect(MONGODB_URI);
  console.log("✅ Connected successfully to MongoDB!\n");

  const email = `lockout_test_${Date.now()}@secguard.com`;
  const password = "SecPassword123!";
  const wrongPassword = "WrongPassword123!";
  const name = "Lockout Tester";

  // Clean up any potential leftover user
  await User.deleteMany({ email });

  // 1. Register test account
  console.log("Step 1: Registering fresh test account...");
  try {
    await axios.post(`${BASE_URL}/signup`, { email, password, name });
    console.log("✅ Signup registration succeeded!\n");
  } catch (err) {
    console.error("❌ Signup failed:", err.response?.data || err.message);
    process.exit(1);
  }

  // 2. Perform OTP validation using dev bypass
  console.log("Step 2: Activating account via OTP bypass...");
  try {
    await axios.post(`${BASE_URL}/verify-otp`, { email, code: "123456" });
    console.log("✅ OTP verified successfully! Account is active.\n");
  } catch (err) {
    console.error("❌ OTP verification failed:", err.response?.data || err.message);
    process.exit(1);
  }

  // 3. First failed login attempt
  console.log("Step 3: Attempting 1st failed login (expected warning with 2 attempts remaining)...");
  try {
    await axios.post(`${BASE_URL}/login`, { email, password: wrongPassword, loginType: "user" });
    console.error("❌ 1st failed attempt was unexpectedly allowed!");
    process.exit(1);
  } catch (err) {
    if (err.response?.status === 401) {
      console.log(`✅ Correctly rejected with status 401!`);
      console.log(`- Response: "${err.response.data.error}"`);
      if (!err.response.data.error.includes("2 attempts remaining")) {
        console.error("❌ Warning message did not indicate remaining attempts correctly.");
        process.exit(1);
      }
    } else {
      console.error("❌ Unexpected response:", err.response?.data || err.message);
      process.exit(1);
    }
  }

  // Verify DB state
  let dbUser = await User.findOne({ email });
  console.log(`- DB state check: loginAttempts = ${dbUser.loginAttempts}, lockUntil = ${dbUser.lockUntil}\n`);
  if (dbUser.loginAttempts !== 1) {
    console.error("❌ Database loginAttempts was not updated to 1");
    process.exit(1);
  }

  // 4. Second failed login attempt
  console.log("Step 4: Attempting 2nd failed login (expected warning with 1 attempt remaining)...");
  try {
    await axios.post(`${BASE_URL}/login`, { email, password: wrongPassword, loginType: "user" });
    console.error("❌ 2nd failed attempt was unexpectedly allowed!");
    process.exit(1);
  } catch (err) {
    if (err.response?.status === 401) {
      console.log(`✅ Correctly rejected with status 401!`);
      console.log(`- Response: "${err.response.data.error}"`);
      if (!err.response.data.error.includes("1 attempt remaining")) {
        console.error("❌ Warning message did not indicate remaining attempts correctly.");
        process.exit(1);
      }
    } else {
      console.error("❌ Unexpected response:", err.response?.data || err.message);
      process.exit(1);
    }
  }

  // Verify DB state
  dbUser = await User.findOne({ email });
  console.log(`- DB state check: loginAttempts = ${dbUser.loginAttempts}, lockUntil = ${dbUser.lockUntil}\n`);
  if (dbUser.loginAttempts !== 2) {
    console.error("❌ Database loginAttempts was not updated to 2");
    process.exit(1);
  }

  // 5. Third failed login attempt (Lockout trigger)
  console.log("Step 5: Attempting 3rd failed login (expected lockout trigger)...");
  try {
    await axios.post(`${BASE_URL}/login`, { email, password: wrongPassword, loginType: "user" });
    console.error("❌ 3rd failed attempt was unexpectedly allowed!");
    process.exit(1);
  } catch (err) {
    if (err.response?.status === 401) {
      console.log(`✅ Correctly rejected with status 401!`);
      console.log(`- Response: "${err.response.data.error}"`);
      if (!err.response.data.error.includes("locked for 5 hours")) {
        console.error("❌ Response did not mention lockout state correctly.");
        process.exit(1);
      }
    } else {
      console.error("❌ Unexpected response:", err.response?.data || err.message);
      process.exit(1);
    }
  }

  // Verify DB state
  dbUser = await User.findOne({ email });
  console.log(`- DB state check: loginAttempts = ${dbUser.loginAttempts}, lockUntil = ${dbUser.lockUntil}`);
  if (dbUser.loginAttempts !== 3 || !dbUser.lockUntil) {
    console.error("❌ Database is not reflecting locked state (loginAttempts should be 3 and lockUntil must be set)");
    process.exit(1);
  }
  console.log(`✅ Lock successfully verified in Database!`);

  // Verify real-time lockout Alert creation in DB
  let dbAlert = await Alert.findOne({ userId: dbUser._id, type: "BRUTE_FORCE" });
  if (!dbAlert) {
    console.error("❌ Database does not contain a BRUTE_FORCE Alert for this locked user!");
    process.exit(1);
  }
  console.log(`✅ BRUTE_FORCE Alert successfully verified in Database! (Alert ID: ${dbAlert._id})\n`);

  // 6. Fourth login attempt (Pre-flight lockout block)
  console.log("Step 6: Attempting 4th login (expected immediate block before password check)...");
  try {
    await axios.post(`${BASE_URL}/login`, { email, password, loginType: "user" });
    console.error("❌ Account was able to login while locked!");
    process.exit(1);
  } catch (err) {
    if (err.response?.status === 403) {
      console.log(`✅ Correctly blocked immediately with status 403!`);
      console.log(`- Response: "${err.response.data.error}"`);
      if (!err.response.data.error.includes("temporarily locked")) {
        console.error("❌ Error response did not match temporary lockout message format");
        process.exit(1);
      }
    } else {
      console.error("❌ Unexpected response:", err.response?.data || err.message);
      process.exit(1);
    }
  }
  console.log("");

  // 7. Test expired lock / simulation
  console.log("Step 7: Simulating expired lock by changing DB lockUntil to past...");
  await User.updateOne({ email }, { $set: { lockUntil: new Date(Date.now() - 1000) } });
  console.log("✅ Updated lockUntil to past.");

  // 8. Try logging in with correct credentials (expected success and attempts reset)
  console.log("Step 8: Logging in with correct credentials post-expiry...");
  try {
    const successRes = await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      fingerprintId: "test_fingerprint_id"
    });
    console.log(`✅ Login succeeded! Risk score: ${successRes.data.riskScore}%`);
  } catch (err) {
    console.error("❌ Login failed post-lockout-expiry:", err.response?.data || err.message);
    process.exit(1);
  }

  // Verify DB state is reset
  dbUser = await User.findOne({ email });
  console.log(`- DB state check: loginAttempts = ${dbUser.loginAttempts}, lockUntil = ${dbUser.lockUntil}`);
  if (dbUser.loginAttempts !== 0 || dbUser.lockUntil) {
    console.error("❌ User schema attempt counters were not reset to 0/null in DB");
    process.exit(1);
  }
  console.log("✅ Counters reset verified in Database!\n");

  // 9. Test success after exactly 2 failed attempts -> MULTIPLE_FAILURES Alert
  console.log("Step 9: Testing success after exactly 2 failed attempts (expected low-intensity MULTIPLE_FAILURES Alert)...");
  
  // Set attempts to 2 directly in DB to simulate 2 failures
  await User.updateOne({ email }, { $set: { loginAttempts: 2 } });
  console.log("✅ Set loginAttempts to 2 in DB.");

  try {
    const successRes3rd = await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      fingerprintId: "test_fingerprint_id"
    });
    console.log(`✅ Successful 3rd login attempt succeeded! Risk score: ${successRes3rd.data.riskScore}%`);
  } catch (err) {
    console.error("❌ 3rd login attempt failed:", err.response?.data || err.message);
    process.exit(1);
  }

  // Verify MULTIPLE_FAILURES Alert was created in DB
  const multipleFailuresAlert = await Alert.findOne({ userId: dbUser._id, type: "MULTIPLE_FAILURES" });
  if (!multipleFailuresAlert) {
    console.error("❌ Database does not contain a MULTIPLE_FAILURES Alert for success on 3rd attempt!");
    process.exit(1);
  }
  console.log(`✅ MULTIPLE_FAILURES Alert successfully verified in Database! (Alert ID: ${multipleFailuresAlert._id}, RiskScore: ${multipleFailuresAlert.riskScore}%)`);

  // Clean up test data
  await User.deleteMany({ email });
  await Alert.deleteMany({ userId: dbUser._id });
  await mongoose.disconnect();

  console.log("\n==================================================");
  console.log("🎉 All Lockout and Alert Scenarios Verified!");
  console.log("==================================================");
  process.exit(0);
}

runTests().catch(err => {
  console.error("Fatal test suite error:", err);
  process.exit(1);
});
