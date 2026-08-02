const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { ensureGuest, ensureAuthenticated } = require('../middleware/auth');
const {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  otpValidation,
  resetPasswordValidation,
  changePasswordValidation,
} = require('../middleware/validator');

router.get('/register', ensureGuest, authController.getRegister);
router.post('/register', ensureGuest, registerValidation, handleValidationErrors, authController.postRegister);

router.get('/login', ensureGuest, authController.getLogin);
router.post('/login', ensureGuest, loginValidation, handleValidationErrors, authController.postLogin);

router.get('/logout', ensureAuthenticated, authController.logout);

router.get('/forgot-password', ensureGuest, authController.getForgotPassword);
router.post(
  '/forgot-password',
  ensureGuest,
  forgotPasswordValidation,
  handleValidationErrors,
  authController.postForgotPassword
);

router.get('/verify-otp', ensureGuest, authController.getVerifyOtp);
router.post('/verify-otp', ensureGuest, otpValidation, handleValidationErrors, authController.postVerifyOtp);

router.get('/reset-password', ensureGuest, authController.getResetPassword);
router.post(
  '/reset-password',
  ensureGuest,
  resetPasswordValidation,
  handleValidationErrors,
  authController.postResetPassword
);

router.get('/change-password', ensureAuthenticated, authController.getChangePassword);
router.post(
  '/change-password',
  ensureAuthenticated,
  changePasswordValidation,
  handleValidationErrors,
  authController.postChangePassword
);

module.exports = router;
