const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;
const connectedUsers = new Map(); // userId -> socketId

const initializeSocket = (socketIo) => {
  io = socketIo;

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (user) {
          socket.userId = user._id.toString();
          socket.userRole = user.role;
          socket.userDepartment = user.department;
        }
      }
      
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      // Allow connection even if auth fails (for guest users)
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Store user connection
    if (socket.userId) {
      connectedUsers.set(socket.userId, socket.id);
      socket.join(`user_${socket.userId}`);
      
      // Join department room for staff
      if (socket.userDepartment) {
        socket.join(`department_${socket.userDepartment}`);
      }
      
      // Join role-based room
      socket.join(`role_${socket.userRole}`);
    }

    // Handle location-based subscriptions
    socket.on('join_location', (coordinates) => {
      if (coordinates && coordinates.lat && coordinates.lng) {
        socket.coordinates = coordinates;
        socket.join(`location_${Math.floor(coordinates.lat)}_${Math.floor(coordinates.lng)}`);
      }
    });

    // Handle issue subscriptions
    socket.on('subscribe_issue', (issueId) => {
      socket.join(`issue_${issueId}`);
    });

    socket.on('unsubscribe_issue', (issueId) => {
      socket.leave(`issue_${issueId}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      if (socket.userId) {
        connectedUsers.delete(socket.userId);
      }
    });

    // Send initial connection confirmation
    socket.emit('connected', {
      message: 'Successfully connected to real-time updates',
      userId: socket.userId || null
    });
  });

  return io;
};

// Emit to specific user
const emitToUser = (userId, event, data) => {
  const socketId = connectedUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};

// Emit to all users in a room
const emitToRoom = (room, event, data) => {
  io.to(room).emit(event, data);
};

// Emit issue update
const emitIssueUpdate = (issue, updateType = 'status_change') => {
  // Emit to issue subscribers
  emitToRoom(`issue_${issue._id}`, 'issue_updated', {
    issue,
    updateType,
    timestamp: new Date()
  });

  // Emit to issue reporter
  if (issue.reportedBy) {
    emitToUser(issue.reportedBy.toString(), 'my_issue_updated', {
      issue,
      updateType,
      timestamp: new Date()
    });
  }

  // Emit to assigned staff
  if (issue.assignedTo) {
    emitToUser(issue.assignedTo.toString(), 'assigned_issue_updated', {
      issue,
      updateType,
      timestamp: new Date()
    });
  }

  // Emit to department
  if (issue.department) {
    emitToRoom(`department_${issue.department}`, 'department_issue_updated', {
      issue,
      updateType,
      timestamp: new Date()
    });
  }

  // Emit to location-based subscribers
  if (issue.location && issue.location.coordinates) {
    const [lng, lat] = issue.location.coordinates;
    const locationRoom = `location_${Math.floor(lat)}_${Math.floor(lng)}`;
    emitToRoom(locationRoom, 'nearby_issue_updated', {
      issue,
      updateType,
      timestamp: new Date()
    });
  }
};

// Emit new issue notification
const emitNewIssue = (issue) => {
  // Emit to admin and staff
  emitToRoom('role_admin', 'new_issue', {
    issue,
    timestamp: new Date()
  });

  emitToRoom('role_staff', 'new_issue', {
    issue,
    timestamp: new Date()
  });

  // Emit to department
  if (issue.department) {
    emitToRoom(`department_${issue.department}`, 'new_department_issue', {
      issue,
      timestamp: new Date()
    });
  }

  // Emit to location-based subscribers
  if (issue.location && issue.location.coordinates) {
    const [lng, lat] = issue.location.coordinates;
    const locationRoom = `location_${Math.floor(lat)}_${Math.floor(lng)}`;
    emitToRoom(locationRoom, 'new_nearby_issue', {
      issue,
      timestamp: new Date()
    });
  }
};

// Send notification to user
const sendNotification = (userId, notification) => {
  emitToUser(userId, 'notification', {
    ...notification,
    timestamp: new Date()
  });
};

// Broadcast system announcement
const broadcastAnnouncement = (announcement, targetRoles = ['citizen']) => {
  targetRoles.forEach(role => {
    emitToRoom(`role_${role}`, 'announcement', {
      ...announcement,
      timestamp: new Date()
    });
  });
};

// Get connected users count
const getConnectedUsersCount = () => {
  return connectedUsers.size;
};

// Get users in room
const getUsersInRoom = (room) => {
  const socketsInRoom = io.sockets.adapter.rooms.get(room);
  return socketsInRoom ? socketsInRoom.size : 0;
};

module.exports = {
  initializeSocket,
  emitToUser,
  emitToRoom,
  emitIssueUpdate,
  emitNewIssue,
  sendNotification,
  broadcastAnnouncement,
  getConnectedUsersCount,
  getUsersInRoom
};