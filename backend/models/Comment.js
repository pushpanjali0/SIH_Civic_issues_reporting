const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  issue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Issue',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: ['public', 'internal', 'status_update'],
    default: 'public'
  },
  attachments: [{
    url: String,
    publicId: String,
    type: {
      type: String,
      enum: ['image', 'document']
    },
    fileName: String
  }],
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  replies: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  metadata: {
    ipAddress: String,
    userAgent: String,
    platform: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
commentSchema.index({ issue: 1, createdAt: -1 });
commentSchema.index({ author: 1 });
commentSchema.index({ type: 1 });

// Virtual for like count
commentSchema.virtual('likeCount').get(function() {
  return this.likes ? this.likes.length : 0;
});

// Virtual for reply count
commentSchema.virtual('replyCount').get(function() {
  return this.replies ? this.replies.length : 0;
});

// Pre-save middleware for edit tracking
commentSchema.pre('save', function(next) {
  if (this.isModified('content') && !this.isNew) {
    this.isEdited = true;
    this.editedAt = new Date();
  }
  next();
});

// Static method to get comments for an issue
commentSchema.statics.getIssueComments = function(issueId, type = 'public') {
  return this.find({
    issue: issueId,
    type: type,
    isDeleted: false
  })
  .populate('author', 'fullName profileImage role')
  .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Comment', commentSchema);