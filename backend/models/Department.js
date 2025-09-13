const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 100
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: 10
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  headOfDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  contactDetails: {
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String
    }
  },
  categories: [{
    type: String,
    enum: [
      'infrastructure',
      'public_utilities',
      'sanitation',
      'traffic_transportation',
      'environmental',
      'public_safety',
      'others'
    ]
  }],
  workingHours: {
    weekdays: {
      start: String,
      end: String
    },
    weekends: {
      start: String,
      end: String
    },
    holidays: Boolean
  },
  budget: {
    allocated: {
      type: Number,
      default: 0
    },
    utilized: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  performance: {
    averageResolutionTime: Number,
    issuesResolved: {
      type: Number,
      default: 0
    },
    issuesPending: {
      type: Number,
      default: 0
    },
    satisfactionRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
departmentSchema.index({ code: 1 });
departmentSchema.index({ categories: 1 });
departmentSchema.index({ isActive: 1 });

// Virtual for staff members
departmentSchema.virtual('staff', {
  ref: 'User',
  localField: '_id',
  foreignField: 'department'
});

// Virtual for issues assigned to department
departmentSchema.virtual('issues', {
  ref: 'Issue',
  localField: '_id',
  foreignField: 'department'
});

// Virtual for staff count
departmentSchema.virtual('staffCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'department',
  count: true
});

// Method to calculate workload
departmentSchema.methods.getWorkload = async function() {
  const Issue = mongoose.model('Issue');
  const pendingIssues = await Issue.countDocuments({
    department: this._id,
    status: { $in: ['reported', 'assigned', 'in_progress'] }
  });
  
  const User = mongoose.model('User');
  const staffCount = await User.countDocuments({
    department: this._id,
    role: { $in: ['staff', 'department_head'] },
    isActive: true
  });
  
  return staffCount > 0 ? pendingIssues / staffCount : pendingIssues;
};

module.exports = mongoose.model('Department', departmentSchema);