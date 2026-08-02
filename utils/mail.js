const transporter = require('../config/mailer');

async function sendOTPEmail(toEmail, otp, name = '') {
  const mailOptions = {
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: 'Your OTP Code - E-Commerce Admin Panel',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; border:1px solid #eee; border-radius:8px; overflow:hidden;">
        <div style="background:#6c5ce7; padding:20px; text-align:center;">
          <h2 style="color:#fff; margin:0;">Password Reset OTP</h2>
        </div>
        <div style="padding:24px;">
          <p>Hi ${name || 'Admin'},</p>
          <p>Use the OTP below to reset your password. This code will expire in ${process.env.OTP_EXPIRY_MINUTES || 10} minutes.</p>
          <div style="text-align:center; margin:24px 0;">
            <span style="font-size:32px; letter-spacing:8px; font-weight:bold; color:#6c5ce7;">${otp}</span>
          </div>
          <p>If you did not request this, please ignore this email or contact your administrator.</p>
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendOTPEmail };
