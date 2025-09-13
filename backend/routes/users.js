const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getUserIssues,
  changePassword,
  updateDeviceToken,
  getUserStats,
  deleteAccount
} = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Get user profile
router.get('/profile', authenticateToken, getProfile);

// Update user profile
router.put('/profile', 
  authenticateToken,
  uploadSingle('profileImage'),
  updateProfile
);

// Get user's reported issues
router.get('/issues', authenticateToken, getUserIssues);

// Get user statistics
router.get('/stats', authenticateToken, getUserStats);

// Change password
router.put('/change-password', authenticateToken, changePassword);

// Update device token for push notifications
router.put('/device-token', authenticateToken, updateDeviceToken);

// Delete user account
router.delete('/account', authenticateToken, deleteAccount);

module.exports = router;