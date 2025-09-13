const express = require('express');
const router = express.Router();
const {
  createIssue,
  getIssues,
  getIssueById,
  updateIssueStatus,
  upvoteIssue,
  getNearbyIssues
} = require('../controllers/issueController');
const { authenticateToken, optionalAuth, checkIssueOwnership } = require('../middleware/auth');
const { uploadMixed, compressImage } = require('../middleware/upload');

// Create new issue
router.post('/', 
  authenticateToken,
  uploadMixed(),
  compressImage,
  createIssue
);

// Get all issues with filters
router.get('/', optionalAuth, getIssues);

// Get nearby issues
router.get('/nearby', getNearbyIssues);

// Get single issue by ID
router.get('/:issueId', optionalAuth, getIssueById);

// Update issue status
router.put('/:issueId/status', 
  authenticateToken,
  checkIssueOwnership,
  updateIssueStatus
);

// Upvote/downvote issue
router.post('/:issueId/upvote', authenticateToken, upvoteIssue);

module.exports = router;