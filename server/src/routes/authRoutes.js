const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  updateMe,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  refreshToken,
  getPermissions,
} = require('../controllers/authController');

const { authenticate, authRateLimit, securityHeaders } = require('../middleware/googleSheetsAuth');

const {
  validateRegister,
  validateLogin,
  validateUpdateMe,
  validateUpdatePassword,
  validateForgotPassword,
  validateResetPassword,
} = require('../middleware/validation');

const router = express.Router();

// Apply security headers to all auth routes
router.use(securityHeaders);

// Public routes
router.post('/register', authRateLimit, validateRegister, register);
router.post('/login', authRateLimit, validateLogin, login);
router.post('/forgot-password', authRateLimit, validateForgotPassword, forgotPassword);
router.patch('/reset-password/:token', authRateLimit, validateResetPassword, resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.post('/refresh', refreshToken);

// Protected routes
router.use(authenticate); // All routes below this middleware are protected

router.post('/logout', logout);
router.get('/me', getMe);
router.patch('/me', validateUpdateMe, updateMe);
router.patch('/update-password', validateUpdatePassword, updatePassword);
router.post('/resend-verification', resendVerification);
router.get('/permissions', getPermissions);

module.exports = router;
