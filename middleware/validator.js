const { body, validationResult } = require('express-validator');
const { STRONG_PASSWORD_REGEX } = require('../utils/helpers');

// Collects express-validator errors, flashes the first one, and redirects back.
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    req.flash('error_msg', messages);
    req.flash('old_input', req.body);
    return res.redirect('back');
  }
  next();
}

const passwordRule = (field = 'password') =>
  body(field)
    .matches(STRONG_PASSWORD_REGEX)
    .withMessage(
      'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.'
    );

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
  passwordRule('password'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Confirm password does not match password.');
    }
    return true;
  }),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotPasswordValidation = [
  body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
];

const otpValidation = [
  body('otp').trim().isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits.'),
];

const resetPasswordValidation = [
  passwordRule('password'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Confirm password does not match password.');
    }
    return true;
  }),
];

const changePasswordValidation = [
  body('oldPassword').notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
  body('newPassword').custom((value, { req }) => {
    if (value === req.body.oldPassword) {
      throw new Error('New password cannot be the same as the old password.');
    }
    return true;
  }),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Confirm password does not match new password.');
    }
    return true;
  }),
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  otpValidation,
  resetPasswordValidation,
  changePasswordValidation,
};
