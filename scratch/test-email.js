const nodemailer = require("nodemailer");
require("dotenv").config({ path: "../.env" });

const host = process.env.SMTP_HOST || "smtp.mailtrap.io";
const port = parseInt(process.env.SMTP_PORT || "2525", 10);
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
const from = process.env.SMTP_FROM || "security@secguard.io";

console.log("=== SMTP DIAGNOSTIC SYSTEM ===");
console.log(`Host: ${host}`);
console.log(`Port: ${port}`);
console.log(`User: ${user ? "****** (Configured)" : "(Empty)"}`);
console.log(`Pass: ${pass ? "****** (Configured)" : "(Empty)"}`);
console.log(`From: ${from}`);
console.log("==============================\n");

if (!user || !pass) {
  console.error("❌ ERROR: SMTP_USER and SMTP_PASS are empty in your .env file!");
  console.log("Please fill in these variables in your .env file before running this test.");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
  tls: { rejectUnauthorized: false }
});

console.log("Testing connection to SMTP server...");
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ CONNECTION FAILED:", error);
  } else {
    console.log("✅ SMTP Server is ready to take our messages!");
    
    // Attempt to send a test message
    console.log(`Sending a test OTP email to: ${user}...`);
    transporter.sendMail({
      from: `"SecGuard System Test" <${from}>`,
      to: user,
      subject: "🔒 SecGuard SMTP Diagnostics Test",
      text: "If you are reading this, your SMTP email verification is fully working!",
      html: "<h1>✅ Email Verification System Working!</h1><p>Your SecGuard SMTP configuration is functional and ready to dispatch live OTP codes.</p>"
    }, (sendErr, info) => {
      if (sendErr) {
        console.error("❌ SEND FAILED:", sendErr);
      } else {
        console.log("🎉 TEST EMAIL SENT SUCCESSFULLY!");
        console.log("Message ID:", info.messageId);
        console.log("Please check your email inbox (or spam folder) for the test mail.");
      }
    });
  }
});
