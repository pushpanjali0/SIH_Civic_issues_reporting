const cloudinary = require('cloudinary').v2;
const { v4: uuidv4 } = require('uuid');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload file to Cloudinary
const uploadToCloudinary = (fileBuffer, folder = 'civic-issues') => {
  return new Promise((resolve, reject) => {
    const uniqueFilename = `${uuidv4()}-${Date.now()}`;
    
    cloudinary.uploader.upload_stream(
      {
        folder: `civic-issues/${folder}`,
        public_id: uniqueFilename,
        resource_type: 'auto',
        quality: 'auto:good',
        fetch_format: 'auto'
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result);
        }
      }
    ).end(fileBuffer);
  });
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Get optimized image URL
const getOptimizedUrl = (publicId, options = {}) => {
  const defaultOptions = {
    quality: 'auto:good',
    fetch_format: 'auto',
    crop: 'limit',
    width: 800,
    height: 600
  };

  return cloudinary.url(publicId, { ...defaultOptions, ...options });
};

// Upload multiple files
const uploadMultipleFiles = async (files, folder = 'civic-issues') => {
  const uploadPromises = files.map(file => uploadToCloudinary(file.buffer, folder));
  
  try {
    const results = await Promise.all(uploadPromises);
    return results;
  } catch (error) {
    console.error('Multiple upload error:', error);
    throw error;
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  getOptimizedUrl,
  uploadMultipleFiles
};