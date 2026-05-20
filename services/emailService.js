import nodemailer from "nodemailer";
import { mailConfig } from "@/config/mailConfig";

// Reusable nodemailer transporter instance
let transporter = null;
try {
  if (mailConfig.auth.user && mailConfig.auth.pass) {
    transporter = nodemailer.createTransport({
      host: mailConfig.host,
      port: mailConfig.port,
      secure: mailConfig.secure,
      auth: {
        user: mailConfig.auth.user,
        pass: mailConfig.auth.pass,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    console.log("📧 Nodemailer SMTP transporter initialized successfully.");
  } else {
    console.log("⚙️ SMTP credentials not found in environment. Running in mock console log mode.");
  }
} catch (error) {
  console.error("❌ Failed to initialize Nodemailer SMTP transporter:", error);
}

/**
 * Sends a premium-designed HTML email with the 6-digit OTP code to the user.
 * Falls back to styled console logging if SMTP is not configured.
 * @param {string} email
 * @param {string} otp
 */
export const sendVerificationOTP = async (email, otp) => {
  // Render clean terminal mock first for developer ease
  console.log("\n" + "=".repeat(60));
  console.log("🔒 SECGUARD EMAIL VERIFICATION SERVICE");
  console.log(`✉️  To:      ${email}`);
  console.log(`🔑  OTP:     ${otp}`);
  console.log("⏱️  Expires: 10 minutes");
  console.log("=".repeat(60) + "\n");

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your SecGuard Account</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: #030712;
          color: #f3f4f6;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background: #090b12;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
        }
        .header {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          padding: 40px 20px;
          text-align: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .logo-shield {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.15);
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }
        .logo-text {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.025em;
          color: #ffffff;
        }
        .content {
          padding: 40px 30px;
          text-align: center;
        }
        h1 {
          font-size: 22px;
          font-weight: 700;
          margin: 0 0 16px 0;
          color: #ffffff;
        }
        p {
          font-size: 14px;
          line-height: 1.6;
          color: #9ca3af;
          margin: 0 0 24px 0;
        }
        .otp-container {
          background: #0d0f1a;
          border: 1px solid rgba(79, 70, 229, 0.2);
          border-radius: 14px;
          padding: 20px;
          margin: 24px auto;
          display: inline-block;
        }
        .otp-code {
          font-family: 'Courier New', Courier, monospace;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 0.25em;
          color: #6366f1;
          margin: 0;
          padding-left: 0.25em;
        }
        .expiry-banner {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #ef4444;
          background: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.15);
          border-radius: 8px;
          padding: 8px 16px;
          display: inline-block;
          margin-bottom: 24px;
        }
        .footer {
          background: #06070b;
          padding: 24px 30px;
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.04);
        }
        .footer-text {
          font-size: 11px;
          color: #4b5563;
          line-height: 1.5;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-shield">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="logo-text">SecGuard AI</div>
        </div>
        <div class="content">
          <h1>Email Verification</h1>
          <p>Please enter the following 6-digit verification code to complete your signup process and verify your identity.</p>
          <div class="otp-container">
            <div class="otp-code">${otp}</div>
          </div>
          <div>
            <div class="expiry-banner">Expires in 10 minutes</div>
          </div>
          <p style="font-size: 12px; margin-bottom: 0; color: #6b7280;">If you did not request this verification, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p class="footer-text">© 2026 SecGuard Security, Inc. All rights reserved.</p>
          <p class="footer-text" style="margin-top: 4px;">Class-certified behavioral anomaly intelligence pipelines.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: mailConfig.from || `"SecGuard AI" <security@secguard.io>`,
        to: email,
        subject: `[SecGuard] Verify your email address (OTP: ${otp})`,
        text: `Your SecGuard verification OTP is ${otp}. This code expires in 10 minutes.`,
        html: htmlContent,
      });
      console.log(`[SMTP] Verification OTP email successfully sent to ${email}`);
    } catch (err) {
      console.error(`[SMTP-ERROR] Failed to send email to ${email}:`, err.message);
    }
  } else {
    console.log(`[SMTP-MOCK] SMTP credentials not configured. Handled via console verification.`);
  }
};

/**
 * Sends a premium-designed security alert email when high-risk login is detected.
 * Falls back to styled console logging if SMTP is not configured.
 * @param {string} email
 * @param {string} message
 * @param {object} details
 */
export const sendSecurityAlert = async (email, message, details = {}) => {
  const { 
    ipAddress = "127.0.0.1", 
    location = "Local Device / Intranet", 
    browser = "SecGuard Sensor Node", 
    riskScore = 0, 
    timestamp = new Date() 
  } = details;

  // Render clean terminal mock first for developer ease
  console.log("\n" + "!".repeat(60));
  console.log("⚠️  SECGUARD SECURITY ALERT LOGGED");
  console.log(`✉️  To:      ${email}`);
  console.log(`🚨  Alert:   ${message}`);
  console.log(`📊  Risk:    ${riskScore}%`);
  console.log(`📍  IP/Loc:  ${ipAddress} (${location})`);
  console.log("!".repeat(60) + "\n");

  const formattedTime = new Date(timestamp).toLocaleString();
  const isBlocked = riskScore > 70;
  
  const statusColor = isBlocked ? "#ef4444" : "#f59e0b";
  const statusText = isBlocked ? "BLOCKED ACCESS ATTEMPT" : "SUSPICIOUS LOGIN CHALLENGED";

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SecGuard Security Alert</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: #030712;
          color: #f3f4f6;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background: #090b12;
          border: 1px solid rgba(239, 68, 68, 0.15);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
        }
        .header {
          background: linear-gradient(135deg, #991b1b 0%, #7f1d1d 100%);
          padding: 40px 20px;
          text-align: center;
          border-bottom: 1px solid rgba(239, 68, 68, 0.2);
        }
        .logo-shield {
          width: 48px;
          height: 48px;
          background: rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }
        .logo-text {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.025em;
          color: #ffffff;
        }
        .content {
          padding: 40px 30px;
        }
        h1 {
          font-size: 20px;
          font-weight: 700;
          margin: 0 0 16px 0;
          color: #ffffff;
          text-align: center;
        }
        .status-badge {
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: ${statusColor};
          background: ${statusColor}10;
          border: 1px solid ${statusColor}30;
          border-radius: 8px;
          padding: 8px 16px;
          display: block;
          margin: 0 auto 24px auto;
          text-align: center;
          max-width: 250px;
        }
        p {
          font-size: 14px;
          line-height: 1.6;
          color: #9ca3af;
          margin: 0 0 24px 0;
        }
        .detail-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
          background: #0d0f1a;
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 12px;
          overflow: hidden;
        }
        .detail-row {
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-label {
          padding: 12px 16px;
          font-size: 11px;
          color: #6b7280;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          width: 35%;
        }
        .detail-value {
          padding: 12px 16px;
          font-size: 13px;
          color: #e5e7eb;
          font-weight: 500;
        }
        .recommendation {
          background: rgba(245, 158, 11, 0.03);
          border-left: 4px solid #f59e0b;
          padding: 16px;
          border-radius: 0 8px 8px 0;
          margin-bottom: 24px;
        }
        .recommendation-title {
          font-size: 13px;
          font-weight: 700;
          color: #f59e0b;
          margin: 0 0 6px 0;
        }
        .recommendation-text {
          font-size: 12px;
          line-height: 1.5;
          color: #9ca3af;
          margin: 0;
        }
        .footer {
          background: #06070b;
          padding: 24px 30px;
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.04);
        }
        .footer-text {
          font-size: 11px;
          color: #4b5563;
          line-height: 1.5;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo-shield">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 9V13M12 17H12.01M5.07 19H18.93C20.47 19 21.43 17.33 20.66 16L13.73 4C12.96 2.67 11.04 2.67 10.27 4L3.34 16C2.57 17.33 3.53 19 5.07 19Z" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="logo-text">SecGuard AI</div>
        </div>
        <div class="content">
          <h1>Security Notification</h1>
          <div class="status-badge">${statusText}</div>
          <p>${message}</p>
          
          <table class="detail-table">
            <tr class="detail-row">
              <td class="detail-label">Risk Level</td>
              <td class="detail-value" style="color: ${statusColor}; font-weight: bold;">${riskScore}% (${isBlocked ? 'Extreme Threat' : 'Medium Suspicion'})</td>
            </tr>
            <tr class="detail-row">
              <td class="detail-label">IP Address</td>
              <td class="detail-value">${ipAddress}</td>
            </tr>
            <tr class="detail-row">
              <td class="detail-label">Location</td>
              <td class="detail-value">${location}</td>
            </tr>
            <tr class="detail-row">
              <td class="detail-label">Device/Agent</td>
              <td class="detail-value">${browser}</td>
            </tr>
            <tr class="detail-row">
              <td class="detail-label">Timestamp</td>
              <td class="detail-value">${formattedTime}</td>
            </tr>
          </table>

          <div class="recommendation">
            <h4 class="recommendation-title">What should you do?</h4>
            <p class="recommendation-text">
              If this was you, you can safely proceed or complete the multi-factor identity challenge requested. 
              <strong>If this was NOT you</strong>, please immediately log into your settings page, terminate all active sessions, and reset your credentials.
            </p>
          </div>
        </div>
        <div class="footer">
          <p class="footer-text">© 2026 SecGuard Security, Inc. All rights reserved.</p>
          <p class="footer-text" style="margin-top: 4px;">Behavioral anomaly monitoring and threat containment unit.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: mailConfig.from || `"SecGuard AI" <security@secguard.io>`,
        to: email,
        subject: `[ALERT] ${statusText} on your SecGuard Account`,
        text: `Security Alert: ${message}\nDetails:\nRisk Score: ${riskScore}%\nIP: ${ipAddress}\nLocation: ${location}\nTime: ${formattedTime}`,
        html: htmlContent,
      });
      console.log(`[SMTP] Security Alert email successfully dispatched to ${email}`);
    } catch (err) {
      console.error(`[SMTP-ERROR] Failed to send security alert email to ${email}:`, err.message);
    }
  } else {
    console.log(`[SMTP-MOCK] SMTP credentials not configured. Handled via console logging.`);
  }
};
