export const sendSecurityAlert = async (email, message) => {
  // In a real production application, use SendGrid, Postmark, or Nodemailer
  // to send an actual email/SMS here.
  console.log(`[ALERT] Sending to ${email}: ${message}`);
  
  // Mock async behavior
  return new Promise((resolve) => setTimeout(resolve, 500));
};
