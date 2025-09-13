const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
exports.authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or inactive user'
      });
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
      department: user.department
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access token expired'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid access token'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// Optional authentication (for guest access)
exports.optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);

      if (user && user.isActive) {
        req.user = {
          userId: user._id.toString(),
          role: user.role,
          department: user.department
        };
      }
    }

    next();
  } catch (error) {
    // Continue without authentication for optional routes
    next();
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Department authorization
exports.authorizeDepartment = async (req, res, next) => {
  try {
    if (!req.user || req.user.role === 'citizen') {
      return res.status(403).json({
        success: false,
        message: 'Department access required'
      });
    }

    // Super admin can access all departments
    if (req.user.role === 'super_admin') {
      return next();
    }

    // Check if user belongs to the department
    const user = await User.findById(req.user.userId);
    if (!user.department) {
      return res.status(403).json({
        success: false,
        message: 'No department assigned'
      });
    }

    req.user.department = user.department;
    next();

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Authorization failed',
      error: error.message
    });
  }
};

// Issue ownership check
exports.checkIssueOwnership = async (req, res, next) => {
  try {
    const { issueId } = req.params;
    const Issue = require('../models/Issue');
    
    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Allow access for: issue reporter, assigned staff, department staff, or admin
    const hasAccess = 
      issue.reportedBy.toString() === req.user.userId ||
      (issue.assignedTo && issue.assignedTo.toString() === req.user.userId) ||
      ['admin', 'department_head', 'super_admin'].includes(req.user.role) ||
      (req.user.department && issue.department && 
       req.user.department.toString() === issue.department.toString());

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this issue'
      });
    }

    req.issue = issue;
    next();

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Authorization check failed',
      error: error.message
    });
  }
};