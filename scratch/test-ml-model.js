const axios = require("axios");

const ML_SERVICE_URL = "http://127.0.0.1:8000";

async function runTests() {
  console.log("==================================================");
  console.log("🤖 Testing SecGuard ML Isolation Forest Service");
  console.log("==================================================\n");

  // Step 1: Retrain model on baseline
  try {
    console.log("🔄 Triggering initial model training...");
    const trainRes = await axios.post(`${ML_SERVICE_URL}/train?user_id=test_user`);
    console.log("✅ Training result:", trainRes.data);
  } catch (err) {
    console.error("❌ Failed to retrain model:", err.message);
    process.exit(1);
  }

  // Step 2: Query normal login behavior
  const normalPayload = {
    user_id: "test_user",
    typing_speed: 150.0, // Typical average typing speed
    time_of_day: 14.5,   // 2:30 PM (Typical work hour)
    is_new_device: 0,    // Same device
    is_new_ip: 0,        // Same IP
    is_new_browser: 0    // Same browser
  };

  try {
    console.log("\n🔍 Testing NORMAL login behavior features...");
    console.log("Payload:", normalPayload);
    const res = await axios.post(`${ML_SERVICE_URL}/analyze`, normalPayload);
    console.log("✅ Prediction response:", res.data);
    console.log(`- Risk Score: ${res.data.risk_score}/100`);
    console.log(`- Is Anomalous: ${res.data.is_anomalous ? "🚨 YES" : "🟢 NO"}`);
  } catch (err) {
    console.error("❌ Failed to analyze normal behavior:", err.message);
  }

  // Step 3: Query highly anomalous login behavior
  const anomalousPayload = {
    user_id: "test_user",
    typing_speed: 450.0, // Erratic/extremely fast bot-like typing speed
    time_of_day: 3.5,    // 3:30 AM (Extreme off-hours)
    is_new_device: 1,    // Unrecognized hardware signature
    is_new_ip: 1,        // Unrecognized location/IP
    is_new_browser: 1    // New browser agent
  };

  try {
    console.log("\n🔍 Testing HIGHLY ANOMALOUS login behavior features...");
    console.log("Payload:", anomalousPayload);
    const res = await axios.post(`${ML_SERVICE_URL}/analyze`, anomalousPayload);
    console.log("✅ Prediction response:", res.data);
    console.log(`- Risk Score: ${res.data.risk_score}/100`);
    console.log(`- Is Anomalous: ${res.data.is_anomalous ? "🚨 YES" : "🟢 NO"}`);
  } catch (err) {
    console.error("❌ Failed to analyze anomalous behavior:", err.message);
  }

  console.log("\n==================================================");
  console.log("🎉 ML Model Testing Session Completed!");
  console.log("==================================================");
}

runTests();
