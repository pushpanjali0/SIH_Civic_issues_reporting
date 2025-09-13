const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  assignIssue,
  bulkUpdateIssues,
  getAnalytics,
  getUsers,
  updateUserRole,
  generateReport
} = require('../controllers/adminController');
const { authenticateToken, authorize } = require('../middleware/auth');

// Admin dashboard statistics
router.get('/dashboard', 
  authenticateToken,
  authorize('admin', 'department_head', 'super_admin'),
  getDashboardStats
);

// Assign issue to staff member
router.put('/issues/:issueId/assign',
  authenticateToken,
  authorize('admin', 'department_head', 'super_admin'),
  assignIssue
);

// Bulk update multiple issues
router.put('/issues/bulk-update',
  authenticateToken,
  authorize('admin', 'department_head', 'super_admin'),
  bulkUpdateIssues
);

// Get analytics data
router.get('/analytics',
  authenticateToken,
  authorize('admin', 'department_head', 'super_admin'),
  getAnalytics
);

// Get all users with filters
router.get('/users',
  authenticateToken,
  authorize('admin', 'super_admin'),
  getUsers
);

// Update user role
router.put('/users/:userId/role',
  authenticateToken,
  authorize('super_admin'),
  updateUserRole
);

// Generate reports
router.get('/reports',
  authenticateToken,
  authorize('admin', 'department_head', 'super_admin'),
  generateReport
);

module.exports = router;