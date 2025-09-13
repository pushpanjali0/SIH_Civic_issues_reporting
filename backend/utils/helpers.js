const crypto = require('crypto');
const moment = require('moment');

// Generate OTP
const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  
  return otp;
};

// Send OTP via SMS (Mock implementation)
const sendOTP = async (phoneNumber, otp) => {
  try {
    // Mock SMS sending - replace with actual SMS service
    console.log(`Sending OTP ${otp} to ${phoneNumber}`);
    
    // If using Twilio or other SMS service:
    // const client = require('twilio')(accountSid, authToken);
    // await client.messages.create({
    //   body: `Your OTP is: ${otp}`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phoneNumber
    // });
    
    return { success: true, message: 'OTP sent successfully' };
  } catch (error) {
    console.error('SMS send error:', error);
    throw new Error('Failed to send OTP');
  }
};

// Generate unique filename
const generateFileName = (originalName, prefix = '') => {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const extension = originalName.split('.').pop();
  
  return `${prefix}${timestamp}_${randomString}.${extension}`;
};

// Calculate distance between two coordinates (in meters)
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

// Validate Indian phone number
const isValidIndianPhone = (phoneNumber) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phoneNumber);
};

// Validate email
const isValidEmail = (email) => {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

// Format date for display
const formatDate = (date, format = 'DD/MM/YYYY HH:mm') => {
  return moment(date).format(format);
};

// Get time ago format
const getTimeAgo = (date) => {
  return moment(date).fromNow();
};

// Sanitize input string
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove basic HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

// Generate random color for avatars
const generateAvatarColor = (name) => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};

// Paginate array
const paginateArray = (array, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  const paginatedItems = array.slice(offset, offset + limit);
  
  return {
    data: paginatedItems,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: array.length,
      pages: Math.ceil(array.length / limit)
    }
  };
};

// Convert coordinates to GeoJSON format
const coordinatesToGeoJSON = (lat, lng) => {
  return {
    type: 'Point',
    coordinates: [parseFloat(lng), parseFloat(lat)]
  };
};

// Generate issue priority score
const calculatePriorityScore = (severity, upvotes, age) => {
  const severityWeight = severity * 20;
  const upvoteWeight = upvotes * 5;
  const ageWeight = Math.max(0, 30 - age); // Newer issues get higher score
  
  return severityWeight + upvoteWeight + ageWeight;
};

// Mask sensitive information
const maskPhoneNumber = (phoneNumber) => {
  if (!phoneNumber || phoneNumber.length < 6) return phoneNumber;
  return phoneNumber.slice(0, 2) + '*'.repeat(6) + phoneNumber.slice(-2);
};

const maskEmail = (email) => {
  if (!email || !email.includes('@')) return email;
  const [username, domain] = email.split('@');
  const maskedUsername = username.slice(0, 2) + '*'.repeat(Math.max(0, username.length - 4)) + username.slice(-2);
  return `${maskedUsername}@${domain}`;
};

// Generate API response
const createResponse = (success, data = null, message = '', errors = []) => {
  const response = { success };
  
  if (message) response.message = message;
  if (data) response.data = data;
  if (errors.length > 0) response.errors = errors;
  
  return response;
};

module.exports = {
  generateOTP,
  sendOTP,
  generateFileName,
  calculateDistance,
  isValidIndianPhone,
  isValidEmail,
  formatDate,
  getTimeAgo,
  sanitizeInput,
  generateAvatarColor,
  paginateArray,
  coordinatesToGeoJSON,
  calculatePriorityScore,
  maskPhoneNumber,
  maskEmail,
  createResponse
};