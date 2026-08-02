const bcrypt = require('bcrypt');
const passport = require('passport');
const crypto = require('crypto');
const Admin = require('../models/Admin');
const { generateOTP, verifyOTP, isOTPVerified, clearOTP } = require('../utils/otp');
const { sendOTPEmail } = require('../utils/mail');

const COOKIE_MAX_AGE = Number(process.env.COOKIE_MAX_AGE) || 7 * 24 * 60 * 60 * 1000;

// GET /register
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// POST /register
exports.postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) {
      req.flash('error_msg', 'An account with this email already exists.');
      return res.redirect('/register');
    }

    const adminCount = await Admin.countDocuments();
    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      // The very first registered account becomes Super Admin automatically
      role: adminCount === 0 ? 'superadmin' : 'employee',
    });

    req.flash('success_msg', 'Registration successful! Please log in.');
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Something went wrong during registration.');
    res.redirect('/register');
  }
};

// GET /login
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// POST /login
exports.postLogin = (req, res, next) => {
  passport.authenticate('local', async (err, admin, info) => {
    if (err) return next(err);

    if (!admin) {
      req.flash('error_msg', (info && info.message) || 'Invalid email or password.');
      return res.redirect('/login');
    }

    req.logIn(admin, async (err) => {
      if (err) return next(err);

      // Remember Me: set a signed cookie holding adminId:token
      if (req.body.remember) {
        const token = crypto.randomBytes(32).toString('hex');
        admin.rememberToken = token;
        await admin.save();

        const cookieValue = Buffer.from(`${admin._id}:${token}`).toString('base64');
        res.cookie('remember_token', cookieValue, {
          maxAge: COOKIE_MAX_AGE,
          httpOnly: true,
        });
      }

      req.flash('success_msg', `Welcome back, ${admin.name}!`);
      return res.redirect('/dashboard');
    });
  })(req, res, next);
};

// GET /logout
exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      req.user.rememberToken = '';
      await req.user.save();
    }
    res.clearCookie('remember_token');
    req.logout((err) => {
      if (err) return next(err);
      req.flash('success_msg', 'You have been logged out.');
      res.redirect('/login');
    });
  } catch (err) {
    next(err);
  }
};

// ---------------- Forgot Password Flow ----------------

// GET /forgot-password
exports.getForgotPassword = (req, res) => {
  res.render('auth/forgot-password', { title: 'Forgot Password' });
};

// POST /forgot-password  -> Check email exists -> Generate OTP -> Send Email
exports.postForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      req.flash('error_msg', 'No account found with that email address.');
      return res.redirect('/forgot-password');
    }

    const otp = await generateOTP(email, 'forgot-password');
    await sendOTPEmail(email, otp, admin.name);

    req.session.resetEmail = email.toLowerCase();
    req.flash('success_msg', 'An OTP has been sent to your email address.');
    res.redirect('/verify-otp');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to send OTP email. Please try again.');
    res.redirect('/forgot-password');
  }
};

// GET /verify-otp
exports.getVerifyOtp = (req, res) => {
  if (!req.session.resetEmail) {
    req.flash('error_msg', 'Please start the forgot password process again.');
    return res.redirect('/forgot-password');
  }
  res.render('auth/verify-otp', { title: 'Verify OTP', email: req.session.resetEmail });
};

// POST /verify-otp
exports.postVerifyOtp = async (req, res) => {
  try {
    const email = req.session.resetEmail;
    if (!email) {
      req.flash('error_msg', 'Session expired. Please start again.');
      return res.redirect('/forgot-password');
    }

    const { otp } = req.body;
    const result = await verifyOTP(email, otp, 'forgot-password');

    if (!result.valid) {
      req.flash('error_msg', result.message);
      return res.redirect('/verify-otp');
    }

    req.flash('success_msg', 'OTP verified. Please set your new password.');
    res.redirect('/reset-password');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to verify OTP.');
    res.redirect('/verify-otp');
  }
};

// GET /reset-password
exports.getResetPassword = async (req, res) => {
  const email = req.session.resetEmail;
  if (!email || !(await isOTPVerified(email, 'forgot-password'))) {
    req.flash('error_msg', 'Please verify OTP before resetting your password.');
    return res.redirect('/forgot-password');
  }
  res.render('auth/reset-password', { title: 'Reset Password' });
};

// POST /reset-password -> Hash Password using bcrypt -> Login Again
exports.postResetPassword = async (req, res) => {
  try {
    const email = req.session.resetEmail;
    if (!email || !(await isOTPVerified(email, 'forgot-password'))) {
      req.flash('error_msg', 'Please verify OTP before resetting your password.');
      return res.redirect('/forgot-password');
    }

    const { password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) {
      req.flash('error_msg', 'Account not found.');
      return res.redirect('/forgot-password');
    }

    admin.password = await bcrypt.hash(password, 10);
    await admin.save();

    await clearOTP(email, 'forgot-password');
    delete req.session.resetEmail;

    req.flash('success_msg', 'Password reset successful. Please log in with your new password.');
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to reset password.');
    res.redirect('/reset-password');
  }
};

// ---------------- Change Password (logged in) ----------------

// GET /change-password
exports.getChangePassword = (req, res) => {
  res.render('auth/change-password', { title: 'Change Password' });
};

// POST /change-password
exports.postChangePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.user._id);

    const isMatch = await bcrypt.compare(oldPassword, admin.password);
    if (!isMatch) {
      req.flash('error_msg', 'Current password is incorrect.');
      return res.redirect('/change-password');
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    req.flash('success_msg', 'Password changed successfully.');
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to change password.');
    res.redirect('/change-password');
  }
};
