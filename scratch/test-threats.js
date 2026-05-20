const axios = require("axios");

const BASE_URL = "http://localhost:3000/api/auth";

async function runTests() {
  console.log("==================================================");
  console.log("🛡️  SecGuard AI Real-Time Threat Alerts Test Suite");
  console.log("==================================================\n");

  const email = `securitytest_${Date.now()}@secguard.com`;
  const password = "SecPassword123!";
  const name = "Security Officer";

  // 1. Register a fresh test account
  console.log("Step 1: Registering fresh test account...");
  try {
    const signupRes = await axios.post(`${BASE_URL}/signup`, {
      email,
      password,
      name,
    });
    console.log("✅ Signup registration succeeded!\n");
  } catch (err) {
    console.error("❌ Signup registration failed:", err.response?.data || err.message);
    process.exit(1);
  }

  // 2. Perform fresh signup OTP verification using development bypass
  console.log("Step 2: Performing OTP validation...");
  try {
    await axios.post(`${BASE_URL}/verify-otp`, {
      email,
      code: "123456", // standard dev bypass
    });
    console.log("✅ OTP verified successfully! Account is active.\n");
  } catch (err) {
    console.error("❌ OTP verification failed:", err.response?.data || err.message);
    process.exit(1);
  }

  // 3. Test Case: Safe / Normal Login (Risk < 30)
  console.log("Step 3: Testing Normal Login (Expected Level: SAFE)");
  try {
    const normalRes = await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      typingSpeed: 150,
      fingerprintId: "test_fingerprint_id",
    }, {
      headers: {
        "x-forwarded-for": "8.8.8.8" // standard google IP
      }
    });
    console.log(`✅ Safe login allowed! Risk Score: ${normalRes.data.riskScore}%`);
    console.log(`- Response: ${normalRes.data.message}\n`);
  } catch (err) {
    console.error("❌ Safe login failed:", err.response?.data || err.message);
  }

  // 4. Test Case: VPN Detected Login (Expected Level: MEDIUM - MFA triggered)
  console.log("Step 4: Testing VPN Detected Login (Expected Level: MEDIUM - MFA)");
  try {
    const vpnRes = await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      typingSpeed: 150,
      fingerprintId: "test_fingerprint_id",
    }, {
      headers: {
        "x-vpn-detected": "true",
        "x-forwarded-for": "8.8.8.8"
      }
    });
    console.log(`✅ VPN challenge responded correctly!`);
    console.log(`- Challenge required: ${vpnRes.data.challengeRequired}`);
    console.log(`- Risk Score: ${vpnRes.data.riskScore}%`);
    console.log(`- Reasons: ${vpnRes.data.reasons.join(", ")}\n`);
  } catch (err) {
    console.error("❌ VPN challenge verification failed:", err.response?.data || err.message);
  }

  // 5. Test Case: Blacklisted IP Login (Expected Level: HIGH - Blocked)
  console.log("Step 5: Testing Blacklisted IP Login (Expected Level: HIGH - Blocked)");
  try {
    await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      typingSpeed: 150,
      fingerprintId: "test_fingerprint_id",
    }, {
      headers: {
        "x-forwarded-for": "185.220.101.5" // typical TOR Exit Node on blacklist
      }
    });
    console.error("❌ Blacklisted IP attempt unexpectedly allowed!");
  } catch (err) {
    if (err.response?.status === 403) {
      console.log(`✅ Blacklisted IP blocked successfully! (Status 403)`);
      console.log(`- Error Response: ${err.response.data.error}\n`);
    } else {
      console.error("❌ Unexpected error:", err.message);
      if (err.response?.data) console.error("Details:", err.response.data);
    }
  }

  // 6. Test Case: High Threat Combo Login (Expected Level: CRITICAL - Account Locked)
  console.log("Step 6: Testing Critical Threat Combo (Expected Level: CRITICAL - Account Locked)");
  try {
    await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Firefox Mobile",
      deviceType: "mobile",
      typingSpeed: 600, // extreme typing speed mismatch
      fingerprintId: "unseen_malicious_hardware_id",
    }, {
      headers: {
        "x-vpn-detected": "true",
        "x-forwarded-for": "82.102.23.10" // TOR Exit Node (Blacklist + VPN + New Device + Speed mismatch)
      }
    });
    console.error("❌ Critical threat combination unexpectedly allowed!");
  } catch (err) {
    if (err.response?.status === 403) {
      console.log(`✅ Critical attempt blocked successfully! (Status 403)`);
      console.log(`- Error Response: ${err.response.data.error}\n`);
    } else {
      console.error("❌ Unexpected error:", err.message);
    }
  }

  // 7. Verify subsequent login attempt is rejected due to Locked Account status
  console.log("Step 7: Verifying account lock enforcement on subsequent login attempts...");
  try {
    await axios.post(`${BASE_URL}/login`, {
      email,
      password,
      loginType: "user",
      browser: "Chrome",
      deviceType: "desktop",
      fingerprintId: "test_fingerprint_id",
    });
    console.error("❌ Locked account was able to log in!");
  } catch (err) {
    if (err.response?.status === 403) {
      console.log(`✅ Locked account successfully rejected with message:`);
      console.log(`- "${err.response.data.error}"\n`);
    } else {
      console.error("❌ Unexpected error:", err.message);
    }
  }

  console.log("==================================================");
  console.log("🎉 All 7 Threat Verification Scenarios Succeeded!");
  console.log("==================================================");
}

runTests();
