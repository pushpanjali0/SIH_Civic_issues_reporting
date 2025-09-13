const Issue = require('../models/Issue');
const User = require('../models/User');
const Department = require('../models/Department');
const Comment = require('../models/Comment');

// Get admin dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalIssues,
      pendingIssues,
      resolvedIssues,
      totalUsers,
      activeUsers,
      departmentStats
    ] = await Promise.all([
      Issue.countDocuments(),
      Issue.countDocuments({ status: { $in: ['reported', 'assigned', 'in_progress'] } }),
      Issue.countDocuments({ status: 'resolved' }),
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'citizen', isActive: true }),
      Issue.aggregate([
        {
          $group: {
            _id: '$department',
            totalIssues: { $sum: 1 },
            pendingIssues: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['reported', 'assigned', 'in_progress']] },
                  1,
                  0
                ]
              }
            },
            resolvedIssues: {
              $sum: {
                $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0]
              }
            }
          }
        },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'department'
          }
        }
      ])
    ]);

    // Recent issues
    const recentIssues = await Issue.find()
      .populate('reportedBy', 'fullName')
      .populate('department', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        overview: {
          totalIssues,
          pendingIssues,
          resolvedIssues,
          totalUsers,
          activeUsers,
          resolutionRate: totalIssues > 0 ? (resolvedIssues / totalIssues * 100).toFixed(2) : 0
        },
        departmentStats,
        recentIssues
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

// Assign issue to staff
exports.assignIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { assignedTo, priority, estimatedResolution } = req.body;

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Verify assignee exists and has appropriate role
    const assignee = await User.findById(assignedTo);
    if (!assignee || !['staff', 'department_head'].includes(assignee.role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid assignee'
      });
    }

    // Update issue
    issue.assignedTo = assignedTo;
    issue.status = 'assigned';
    if (priority) issue.priority = priority;
    if (estimatedResolution) issue.estimatedResolution = new Date(estimatedResolution);

    await issue.save();

    // Add assignment comment
    await Comment.create({
      issue: issueId,
      author: req.user.userId,
      content: `Issue assigned to ${assignee.fullName}`,
      type: 'internal'
    });

    res.json({
      success: true,
      message: 'Issue assigned successfully',
      data: issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to assign issue',
      error: error.message
    });
  }
};

// Bulk update issues
exports.bulkUpdateIssues = async (req, res) => {
  try {
    const { issueIds, update } = req.body;

    if (!issueIds || !Array.isArray(issueIds) || issueIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Issue IDs are required'
      });
    }

    const result = await Issue.updateMany(
      { _id: { $in: issueIds } },
      { $set: update },
      { runValidators: true }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} issues updated successfully`,
      data: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update issues',
      error: error.message
    });
  }
};

// Get analytics data
exports.getAnalytics = async (req, res) => {
  try {
    const { period = '30d', startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
      const days = parseInt(period.replace('d', ''));
      const start = new Date();
      start.setDate(start.getDate() - days);
      dateFilter = { createdAt: { $gte: start } };
    }

    // Issues by category
    const issuesByCategory = await Issue.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Issues by status
    const issuesByStatus = await Issue.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Daily issue trends
    const dailyTrends = await Issue.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          reported: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Average resolution time by department
    const resolutionTimes = await Issue.aggregate([
      {
        $match: {
          ...dateFilter,
          status: 'resolved',
          actualResolution: { $exists: true }
        }
      },
      {
        $group: {
          _id: '$department',
          averageTime: {
            $avg: {
              $divide: [
                { $subtract: ['$actualResolution', '$createdAt'] },
                1000 * 60 * 60 * 24 // Convert to days
              ]
            }
          },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department'
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        issuesByCategory,
        issuesByStatus,
        dailyTrends,
        resolutionTimes
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
};

// Manage users
exports.getUsers = async (req, res) => {
  try {
    const {
      role,
      isActive,
      page = 1,
      limit = 20,
      search
    } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('department', 'name')
        .select('-password -refreshToken -otp')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// Update user role
exports.updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, department } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    if (department) user.department = department;
    
    await user.save();

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update user role',
      error: error.message
    });
  }
};

// Generate reports
exports.generateReport = async (req, res) => {
  try {
    const { type, startDate, endDate, department } = req.query;

    const dateFilter = {
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };

    let reportData = {};

    switch (type) {
      case 'performance':
        reportData = await Issue.aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: '$department',
              totalIssues: { $sum: 1 },
              resolvedIssues: {
                $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
              },
              avgResolutionTime: {
                $avg: {
                  $cond: [
                    { $eq: ['$status', 'resolved'] },
                    { $divide: [{ $subtract: ['$actualResolution', '$createdAt'] }, 1000 * 60 * 60 * 24] },
                    null
                  ]
                }
              }
            }
          },
          {
            $lookup: {
              from: 'departments',
              localField: '_id',
              foreignField: '_id',
              as: 'department'
            }
          }
        ]);
        break;

      case 'summary':
        const summary = await Issue.aggregate([
          { $match: dateFilter },
          {
            $facet: {
              byCategory: [
                { $group: { _id: '$category', count: { $sum: 1 } } }
              ],
              byStatus: [
                { $group: { _id: '$status', count: { $sum: 1 } } }
              ],
              bySeverity: [
                { $group: { _id: '$severity', count: { $sum: 1 } } }
              ]
            }
          }
        ]);
        reportData = summary[0];
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type'
        });
    }

    res.json({
      success: true,
      data: reportData,
      metadata: {
        type,
        period: { startDate, endDate },
        generatedAt: new Date()
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};