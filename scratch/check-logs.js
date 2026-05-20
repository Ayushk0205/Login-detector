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
const RiskScoreSchema = new mongoose.Schema({}, { strict: false, collection: "riskscores" });
const AlertSchema = new mongoose.Schema({}, { strict: false, collection: "alerts" });

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const LoginLog = mongoose.models.LoginLog || mongoose.model("LoginLog", LoginLogSchema);
const RiskScore = mongoose.models.RiskScore || mongoose.model("RiskScore", RiskScoreSchema);
const Alert = mongoose.models.Alert || mongoose.model("Alert", AlertSchema);

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to DB.");

  const user = await User.findOne({ email: "user@secguard.com" });
  if (!user) {
    console.log("Admin user not found.");
    await mongoose.disconnect();
    return;
  }

  console.log("\n--- User Document ---");
  console.log(JSON.stringify(user, null, 2));

  console.log("\n--- Last 5 Login Logs ---");
  const logs = await LoginLog.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);
  for (const log of logs) {
    console.log(`- Time: ${log.createdAt || log.timestamp}, IP: ${log.ipAddress}, Status: ${log.status}, Browser: ${log.browser}`);
  }

  console.log("\n--- Last 5 Risk Scores ---");
  const riskScores = await RiskScore.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);
  for (const rs of riskScores) {
    console.log(`- Score: ${rs.score}%, Reasons: ${JSON.stringify(rs.reasons)}`);
  }

  console.log("\n--- Last 5 Alerts ---");
  const alerts = await Alert.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5);
  for (const alert of alerts) {
    console.log(`- Type: ${alert.type}, RiskScore: ${alert.riskScore}%, Resolved: ${alert.resolved}`);
  }

  await mongoose.disconnect();
}

run().catch(console.error);
