/**
 * File Upload Middleware using Multer
 * Handles file uploads for evidence, documents, and profile images
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const createUploadDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = 'uploads/';
    
    // Determine upload path based on file type
    if (file.fieldname === 'profileImage') {
      uploadPath += 'profiles/';
    } else if (file.fieldname === 'evidence' || file.fieldname === 'document') {
      uploadPath += 'evidence/';
    } else {
      uploadPath += 'others/';
    }
    
    createUploadDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Create unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    cb(null, nameWithoutExt + '-' + uniqueSuffix + ext);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = {
    image: /jpeg|jpg|png|gif|webp/,
    document: /pdf|doc|docx|txt|rtf/,
    video: /mp4|avi|mov|wmv/,
    audio: /mp3|wav|m4a/
  };

  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  const mimetype = file.mimetype.toLowerCase();

  // Check if file type is allowed
  const isImage = allowedTypes.image.test(ext) && mimetype.startsWith('image/');
  const isDocument = allowedTypes.document.test(ext);
  const isVideo = allowedTypes.video.test(ext) && mimetype.startsWith('video/');
  const isAudio = allowedTypes.audio.test(ext) && mimetype.startsWith('audio/');

  if (isImage || isDocument || isVideo || isAudio) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: images, PDFs, documents, videos, and audio files.`), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max file size
  },
  fileFilter: fileFilter
});

// Middleware for single file upload
const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    const uploadMiddleware = upload.single(fieldName);
    
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size exceeds 10MB limit'
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  };
};

// Middleware for multiple file uploads
const uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    const uploadMiddleware = upload.array(fieldName, maxCount);
    
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'One or more files exceed 10MB limit'
          });
        } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: `Too many files. Maximum allowed: ${maxCount}`
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  };
};

// Middleware for multiple fields
const uploadFields = (fields) => {
  return (req, res, next) => {
    const uploadMiddleware = upload.fields(fields);
    
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  };
};

// Utility function to delete file
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// Middleware to process uploaded file info
const processFileInfo = (req, res, next) => {
  if (req.file) {
    req.fileInfo = {
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileUrl: `/${req.file.path.replace(/\\/g, '/')}`,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadDate: new Date()
    };
  } else if (req.files) {
    if (Array.isArray(req.files)) {
      req.filesInfo = req.files.map(file => ({
        fileName: file.filename,
        originalName: file.originalname,
        fileUrl: `/${file.path.replace(/\\/g, '/')}`,
        fileSize: file.size,
        mimeType: file.mimetype,
        uploadDate: new Date()
      }));
    } else {
      req.filesInfo = {};
      for (let fieldName in req.files) {
        req.filesInfo[fieldName] = req.files[fieldName].map(file => ({
          fileName: file.filename,
          originalName: file.originalname,
          fileUrl: `/${file.path.replace(/\\/g, '/')}`,
          fileSize: file.size,
          mimeType: file.mimetype,
          uploadDate: new Date()
        }));
      }
    }
  }
  next();
};

module.exports = {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  deleteFile,
  processFileInfo
};