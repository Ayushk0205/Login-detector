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

const UserSchema = new mongoose.Schema({}, { strict: false, collection: "users" });
const LoginLogSchema = new mongoose.Schema({}, { strict: false, collection: "loginlogs" });
const AlertSchema = new mongoose.Schema({}, { strict: false, collection: "alerts" });
const RiskScoreSchema = new mongoose.Schema({}, { strict: false, collection: "riskscores" });

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const LoginLog = mongoose.models.LoginLog || mongoose.model("LoginLog", LoginLogSchema);
const Alert = mongoose.models.Alert || mongoose.model("Alert", AlertSchema);
const RiskScore = mongoose.models.RiskScore || mongoose.model("RiskScore", RiskScoreSchema);

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to DB.");

  // Find all test users with 'lockout_test_' in their email
  const testUsers = await User.find({ email: /lockout_test_/i });
  const testUserIds = testUsers.map(u => u._id);

  if (testUserIds.length > 0) {
    console.log(`Found ${testUsers.length} test users. Clearing their logs...`);
    
    const logsDel = await LoginLog.deleteMany({ userId: { $in: testUserIds } });
    console.log(`Deleted ${logsDel.deletedCount} test login logs.`);

    const alertsDel = await Alert.deleteMany({ userId: { $in: testUserIds } });
    console.log(`Deleted ${alertsDel.deletedCount} test alerts.`);

    const riskDel = await RiskScore.deleteMany({ userId: { $in: testUserIds } });
    console.log(`Deleted ${riskDel.deletedCount} test risk scores.`);

    const usersDel = await User.deleteMany({ _id: { $in: testUserIds } });
    console.log(`Deleted ${usersDel.deletedCount} test users.`);
  } else {
    console.log("No test users found.");
  }

  // Also clear general login logs for other non-admin/non-existing users from localhost in the last 5 minutes to fully reset
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  const generalLogsDel = await LoginLog.deleteMany({
    userId: { $ne: "6a0b11b545ab3caeedef8e9c" }, // keep admin logs if any
    ipAddress: { $in: ["::1", "127.0.0.1", "localhost"] },
    timestamp: { $gte: fiveMinutesAgo }
  });
  console.log(`Deleted ${generalLogsDel.deletedCount} other localhost logs from the last 5 minutes.`);

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch(console.error);
