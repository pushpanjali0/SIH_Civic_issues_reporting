const multer = require('multer');
const path = require('path');

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    'image/jpeg': true,
    'image/jpg': true,
    'image/png': true,
    'image/gif': true,
    'audio/mpeg': true,
    'audio/wav': true,
    'audio/mp3': true,
    'audio/mp4': true
  };

  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`), false);
  }
};

// Base multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
    files: 5 // Maximum 5 files
  }
});

// Single image upload
exports.uploadSingle = (fieldName) => {
  return (req, res, next) => {
    const singleUpload = upload.single(fieldName);
    
    singleUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
              success: false,
              message: 'File size too large. Maximum size allowed is 10MB'
            });
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
              success: false,
              message: 'Too many files uploaded'
            });
          }
        }
        
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed'
        });
      }
      
      next();
    });
  };
};

// Multiple images upload
exports.uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    const multipleUpload = upload.array(fieldName, maxCount);
    
    multipleUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
              success: false,
              message: 'One or more files are too large. Maximum size allowed is 10MB per file'
            });
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
              success: false,
              message: `Too many files uploaded. Maximum ${maxCount} files allowed`
            });
          }
        }
        
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed'
        });
      }
      
      next();
    });
  };
};

// Mixed upload (images and audio)
exports.uploadMixed = () => {
  return (req, res, next) => {
    const mixedUpload = upload.fields([
      { name: 'images', maxCount: 5 },
      { name: 'audio', maxCount: 1 }
    ]);
    
    mixedUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
              success: false,
              message: 'File size too large. Maximum size allowed is 10MB'
            });
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
              success: false,
              message: 'Too many files uploaded'
            });
          }
        }
        
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed'
        });
      }
      
      next();
    });
  };
};

// File validation middleware
exports.validateFile = (req, res, next) => {
  // Check if at least one file is uploaded for issue creation
  if (req.originalUrl.includes('/issues') && req.method === 'POST') {
    if (!req.files || (!req.files.images && !req.file)) {
      return res.status(400).json({
        success: false,
        message: 'At least one image is required to report an issue'
      });
    }
  }
  
  next();
};

// Image compression middleware (optional)
exports.compressImage = async (req, res, next) => {
  try {
    if (req.file && req.file.mimetype.startsWith('image/')) {
      const sharp = require('sharp');
      
      // Compress image
      const compressedBuffer = await sharp(req.file.buffer)
        .resize(1920, 1080, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .jpeg({ 
          quality: 80,
          progressive: true 
        })
        .toBuffer();
      
      req.file.buffer = compressedBuffer;
    }
    
    if (req.files && req.files.images) {
      for (let i = 0; i < req.files.images.length; i++) {
        const file = req.files.images[i];
        if (file.mimetype.startsWith('image/')) {
          const sharp = require('sharp');
          
          const compressedBuffer = await sharp(file.buffer)
            .resize(1920, 1080, { 
              fit: 'inside',
              withoutEnlargement: true 
            })
            .jpeg({ 
              quality: 80,
              progressive: true 
            })
            .toBuffer();
          
          req.files.images[i].buffer = compressedBuffer;
        }
      }
    }
    
    next();
  } catch (error) {
    console.error('Image compression error:', error);
    // Continue without compression if it fails
    next();
  }
};