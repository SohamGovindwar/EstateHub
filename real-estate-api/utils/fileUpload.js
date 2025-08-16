// File upload utility functions
const path = require('path');
const config = require('../config/config');

// Validate file type
const isValidFileType = (mimetype) => {
  return config.ALLOWED_FILE_TYPES.includes(mimetype);
};

// Validate file size
const isValidFileSize = (size) => {
  return size <= config.MAX_FILE_SIZE;
};

// Generate unique filename
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1E9);
  const extension = path.extname(originalName);
  return `${timestamp}-${random}${extension}`;
};

// Validate multiple files
const validateFiles = (files) => {
  const errors = [];
  
  if (!files || files.length === 0) {
    return { isValid: true, errors: [] };
  }

  // Check maximum number of files (e.g., 10 images per property)
  if (files.length > 10) {
    errors.push('Maximum 10 images allowed per property');
  }

  files.forEach((file, index) => {
    // Check file type
    if (!isValidFileType(file.mimetype)) {
      errors.push(`File ${index + 1}: Invalid file type. Only JPEG, PNG, and WebP images are allowed.`);
    }

    // Check file size
    if (!isValidFileSize(file.size)) {
      errors.push(`File ${index + 1}: File size too large. Maximum ${config.MAX_FILE_SIZE / (1024 * 1024)}MB allowed.`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Process file for upload
const processFileForUpload = (file) => {
  return {
    buffer: file.buffer,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    filename: generateFileName(file.originalname)
  };
};

// Get file extension from mimetype
const getExtensionFromMimetype = (mimetype) => {
  const mimeToExt = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
  };
  return mimeToExt[mimetype] || '.jpg';
};

// Format file size for display
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

module.exports = {
  isValidFileType,
  isValidFileSize,
  generateFileName,
  validateFiles,
  processFileForUpload,
  getExtensionFromMimetype,
  formatFileSize
};