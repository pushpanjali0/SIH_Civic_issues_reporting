const Issue = require('../models/Issue');
const User = require('../models/User');
const Department = require('../models/Department');
const Comment = require('../models/Comment');
const { uploadToCloudinary } = require('../services/cloudinary');

// Create new issue
exports.createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      subCategory,
      severity,
      location,
      address,
      tags
    } = req.body;

    // Upload images if provided
    const images = [];
    if (req.files && req.files.images) {
      const imageFiles = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      
      for (const file of imageFiles) {
        const result = await uploadToCloudinary(file.buffer, 'issues');
        images.push({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    }

    // Upload audio if provided
    let audioNote = null;
    if (req.files && req.files.audio) {
      const result = await uploadToCloudinary(req.files.audio.buffer, 'audio');
      audioNote = {
        url: result.secure_url,
        publicId: result.public_id
      };
    }

    // Create issue
    const issue = new Issue({
      title,
      description,
      category,
      subCategory,
      severity: parseInt(severity),
      location: {
        type: 'Point',
        coordinates: [parseFloat(location.longitude), parseFloat(location.latitude)]
      },
      address,
      images,
      audioNote,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      reportedBy: req.user.userId
    });

    await issue.save();
    await issue.populate('reportedBy', 'fullName phoneNumber');

    res.status(201).json({
      success: true,
      message: 'Issue reported successfully',
      data: issue
    });

  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create issue',
      error: error.message
    });
  }
};

// Get all issues with filters
exports.getIssues = async (req, res) => {
  try {
    const {
      category,
      status,
      severity,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
      lat,
      lng,
      radius = 5000 // 5km default
    } = req.query;

    // Build query
    const query = {};
    
    if (category) query.category = category;
    if (status) query.status = status;
    if (severity) query.severity = parseInt(severity);

    // Location-based filtering
    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }

    // Public issues only for citizens
    if (req.user.role === 'citizen') {
      query.isPublic = true;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [issues, total] = await Promise.all([
      Issue.find(query)
        .populate('reportedBy', 'fullName')
        .populate('assignedTo', 'fullName')
        .populate('department', 'name')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      Issue.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        issues,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issues',
      error: error.message
    });
  }
};

// Get single issue
exports.getIssueById = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findById(issueId)
      .populate('reportedBy', 'fullName phoneNumber profileImage')
      .populate('assignedTo', 'fullName phoneNumber')
      .populate('department', 'name contactDetails')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'fullName profileImage role'
        }
      });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    res.json({
      success: true,
      data: issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issue',
      error: error.message
    });
  }
};

// Update issue status
exports.updateIssueStatus = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { status, comment, images } = req.body;

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    // Check authorization
    if (req.user.role === 'citizen' && issue.reportedBy.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this issue'
      });
    }

    issue.status = status;
    
    if (status === 'resolved') {
      issue.actualResolution = new Date();
    }

    await issue.save();

    // Add comment if provided
    if (comment) {
      await Comment.create({
        issue: issueId,
        author: req.user.userId,
        content: comment,
        type: 'status_update'
      });
    }

    res.json({
      success: true,
      message: 'Issue status updated successfully',
      data: issue
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update issue status',
      error: error.message
    });
  }
};

// Upvote issue
exports.upvoteIssue = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findById(issueId);
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }

    const existingUpvote = issue.upvotes.find(
      upvote => upvote.user.toString() === req.user.userId
    );

    if (existingUpvote) {
      // Remove upvote
      issue.upvotes = issue.upvotes.filter(
        upvote => upvote.user.toString() !== req.user.userId
      );
    } else {
      // Add upvote
      issue.upvotes.push({
        user: req.user.userId,
        upvotedAt: new Date()
      });
    }

    await issue.save();

    res.json({
      success: true,
      message: existingUpvote ? 'Upvote removed' : 'Issue upvoted',
      data: {
        upvoteCount: issue.upvotes.length,
        userUpvoted: !existingUpvote
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upvote issue',
      error: error.message
    });
  }
};

// Get nearby issues
exports.getNearbyIssues = async (req, res) => {
  try {
    const { lat, lng, radius = 1000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const issues = await Issue.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      },
      isPublic: true,
      status: { $ne: 'closed' }
    })
    .populate('reportedBy', 'fullName')
    .limit(50);

    res.json({
      success: true,
      data: issues
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby issues',
      error: error.message
    });
  }
};