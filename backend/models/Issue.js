const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  category: {
    type: String,
    required: true,
    enum: [
      'infrastructure',
      'public_utilities',
      'sanitation',
      'traffic_transportation',
      'environmental',
      'public_safety',
      'others'
    ]
  },
  subCategory: {
    type: String,
    required: true,
    trim: true
  },
  severity: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    default: 3
  },
  status: {
    type: String,
    enum: ['reported', 'assigned', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'reported'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    }
  },
  address: {
    formatted: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    landmark: String
  },
  images: [{
    url: String,
    publicId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  audioNote: {
    url: String,
    publicId: String,
    duration: Number
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  upvotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    upvotedAt: {
      type: Date,
      default: Date.now
    }
  }],
  estimatedResolution: Date,
  actualResolution: Date,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  tags: [String],
  isPublic: {
    type: Boolean,
    default: true
  },
  rejectionReason: String,
  metadata: {
    deviceInfo: String,
    appVersion: String,
    reportingMethod: {
      type: String,
      enum: ['mobile', 'web', 'call'],
      default: 'mobile'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
issueSchema.index({ location: '2dsphere' });
issueSchema.index({ category: 1, status: 1 });
issueSchema.index({ reportedBy: 1 });
issueSchema.index({ assignedTo: 1 });
issueSchema.index({ department: 1 });
issueSchema.index({ createdAt: -1 });
issueSchema.index({ severity: -1, priority: -1 });

// Virtual for comments
issueSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'issue'
});

// Virtual for progress updates
issueSchema.virtual('progressUpdates', {
  ref: 'ProgressUpdate',
  localField: '_id',
  foreignField: 'issue'
});

// Virtual for upvote count
issueSchema.virtual('upvoteCount').get(function() {
  return this.upvotes ? this.upvotes.length : 0;
});

// Pre-save middleware to set department based on category
issueSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('category')) {
    try {
      const Department = mongoose.model('Department');
      const department = await Department.findOne({
        categories: { $in: [this.category] }
      });
      
      if (department) {
        this.department = department._id;
      }
    } catch (error) {
      console.error('Error setting department:', error);
    }
  }
  next();
});

module.exports = mongoose.model('Issue', issueSchema);