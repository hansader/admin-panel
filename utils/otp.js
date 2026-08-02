const otpGenerator = require('otp-generator');
const OTP = require('../models/OTP');

const EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES) || 10;

async function generateOTP(email, purpose = 'forgot-password') {
  const otp = otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
  });

  const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000);

  // Remove any previous OTPs for this email/purpose so only the latest is valid
  await OTP.deleteMany({ email: email.toLowerCase(), purpose });

  await OTP.create({ email: email.toLowerCase(), otp, purpose, expiresAt });

  return otp;
}

async function verifyOTP(email, otp, purpose = 'forgot-password') {
  const record = await OTP.findOne({ email: email.toLowerCase(), purpose }).sort({ createdAt: -1 });

  if (!record) {
    return { valid: false, message: 'OTP not found. Please request a new one.' };
  }

  if (record.expiresAt < new Date()) {
    await OTP.deleteOne({ _id: record._id });
    return { valid: false, message: 'OTP has expired. Please request a new one.' };
  }

  if (record.otp !== otp) {
    return { valid: false, message: 'Invalid OTP. Please try again.' };
  }

  record.verified = true;
  await record.save();

  return { valid: true, message: 'OTP verified successfully.' };
}

async function isOTPVerified(email, purpose = 'forgot-password') {
  const record = await OTP.findOne({ email: email.toLowerCase(), purpose, verified: true }).sort({ createdAt: -1 });
  return !!record;
}

async function clearOTP(email, purpose = 'forgot-password') {
  await OTP.deleteMany({ email: email.toLowerCase(), purpose });
}

module.exports = { generateOTP, verifyOTP, isOTPVerified, clearOTP };
