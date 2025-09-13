const cloudinary = require('cloudinary').v2;

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  // Test connection
  const testConnection = async () => {
    try {
      const result = await cloudinary.api.ping();
      console.log('Cloudinary connected successfully:', result);
      return true;
    } catch (error) {
      console.error('Cloudinary connection failed:', error.message);
      return false;
    }
  };

  return { testConnection };
};

// Cloudinary upload presets
const uploadPresets = {
  issues: {
    folder: 'civic-issues/issues',
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
      { crop: 'limit', width: 1920, height: 1080 }
    ]
  },
  profiles: {
    folder: 'civic-issues/profiles',
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
      { crop: 'fill', width: 300, height: 300, gravity: 'face' },
      { radius: 'max' }
    ]
  },
  audio: {
    folder: 'civic-issues/audio',
    resource_type: 'video'
  }
};

module.exports = {
  configureCloudinary,
  uploadPresets
};