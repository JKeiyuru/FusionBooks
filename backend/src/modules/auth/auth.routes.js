// backend/src/modules/auth/auth.routes.js
const express = require('express');
const { protect } = require('../../middleware/auth.middleware');
const {
  loginLimiter,
  registerLimiter,
  resetPasswordLimiter,
} = require('./auth.middleware');
const {
  register,
  login,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  refreshToken,
} = require('./auth.controller');

const router = express.Router();

// Public routes with rate limiting
router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/forgot-password', resetPasswordLimiter, forgotPassword);
router.post('/reset-password', resetPasswordLimiter, resetPassword);

// Protected routes
router.use(protect); // All routes below this require authentication
router.post('/logout', logout);
router.put('/change-password', changePassword);
router.post('/refresh-token', refreshToken);

module.exports = router;