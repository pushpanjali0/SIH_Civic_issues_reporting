const express = require('express');
const router = express.Router();
const {
  register,
  verifyOTP,
  login,
  refreshToken,
  logout,
  resendOTP
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Register new user
router.post('/register', [
  body('phoneNumber')
    .isMobilePhone('en-IN')
    .withMessage('Please provide a valid Indian phone number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('fullName')
    .notEmpty()
    .trim()
    .withMessage('Full name is required'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address')
], validateRequest, register);

// Verify OTP
router.post('/verify-otp', [
  body('phoneNumber')
    .isMobilePhone('en-IN')
    .withMessage('Please provide a valid phone number'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be 6 digits')
], validateRequest, verifyOTP);

// Login user
router.post('/login', [
  body('phoneNumber')
    .isMobilePhone('en-IN')
    .withMessage('Please provide a valid phone number'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
], validateRequest, login);

// Refresh access token
router.post('/refresh-token', [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required')
], validateRequest, refreshToken);

// Resend OTP
router.post('/resend-otp', [
  body('phoneNumber')
    .isMobilePhone('en-IN')
    .withMessage('Please provide a valid phone number')
], validateRequest, resendOTP);

// Logout user
router.post('/logout', authenticateToken, logout);

module.exports = router;