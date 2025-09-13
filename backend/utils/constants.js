// User roles
const USER_ROLES = {
  CITIZEN: 'citizen',
  STAFF: 'staff',
  ADMIN: 'admin',
  DEPARTMENT_HEAD: 'department_head',
  SUPER_ADMIN: 'super_admin'
};

// Issue categories
const ISSUE_CATEGORIES = {
  INFRASTRUCTURE: 'infrastructure',
  PUBLIC_UTILITIES: 'public_utilities',
  SANITATION: 'sanitation',
  TRAFFIC_TRANSPORTATION: 'traffic_transportation',
  ENVIRONMENTAL: 'environmental',
  PUBLIC_SAFETY: 'public_safety',
  OTHERS: 'others'
};

// Issue statuses
const ISSUE_STATUSES = {
  REPORTED: 'reported',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  REJECTED: 'rejected'
};

// Issue priorities
const ISSUE_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Issue severity levels (1-5)
const ISSUE_SEVERITY = {
  VERY_LOW: 1,
  LOW: 2,
  MEDIUM: 3,
  HIGH: 4,
  CRITICAL: 5
};

// Comment types
const COMMENT_TYPES = {
  PUBLIC: 'public',
  INTERNAL: 'internal',
  STATUS_UPDATE: 'status_update'
};

// File upload limits
const UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_FILES: 5,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/mp4']
};

// API response messages
const MESSAGES = {
  SUCCESS: {
    CREATED: 'Created successfully',
    UPDATED: 'Updated successfully',
    DELETED: 'Deleted successfully',
    FOUND: 'Data retrieved successfully'
  },
  ERROR: {
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Access forbidden',
    VALIDATION_FAILED: 'Validation failed',
    INTERNAL_ERROR: 'Internal server error',
    DUPLICATE: 'Resource already exists'
  }
};

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

// Location defaults
const LOCATION = {
  DEFAULT_RADIUS: 5000, // 5km in meters
  MAX_RADIUS: 50000 // 50km in meters
};

// Notification types
const NOTIFICATION_TYPES = {
  ISSUE_ASSIGNED: 'issue_assigned',
  ISSUE_STATUS_CHANGED: 'issue_status_changed',
  ISSUE_RESOLVED: 'issue_resolved',
  NEW_COMMENT: 'new_comment',
  SYSTEM_ANNOUNCEMENT: 'system_announcement'
};

// Department codes
const DEPARTMENT_CODES = {
  PWD: 'Public Works Department',
  SANITATION: 'Sanitation Department',
  TRAFFIC: 'Traffic Police',
  ELECTRICITY: 'Electricity Board',
  WATER: 'Water Supply Department',
  ENVIRONMENT: 'Environment Department'
};

module.exports = {
  USER_ROLES,
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
  ISSUE_SEVERITY,
  COMMENT_TYPES,
  UPLOAD_LIMITS,
  MESSAGES,
  PAGINATION,
  LOCATION,
  NOTIFICATION_TYPES,
  DEPARTMENT_CODES
};