// MongoDB GridFS file storage configuration
const multer = require('multer');
const { GridFSBucket } = require('mongodb');
const mongoose = require('mongoose');
const config = require('./config');

let gfsBucket;

// Initialize GridFS bucket when MongoDB connects
mongoose.connection.once('open', () => {
    gfsBucket = new GridFSBucket(mongoose.connection.db, {
        bucketName: 'propertyImages'
    });
    console.log('📁 GridFS initialized for file storage');
});

// Memory storage for multer (files will be stored in MongoDB)
const memoryStorage = multer.memoryStorage();

// Simple file filter that accepts all files
const fileFilter = (req, file, cb) => {
    console.log(`File received: field=${file.fieldname}, type=${file.mimetype}, name=${file.originalname}`);
    cb(null, true);
};

// Basic multer configuration
const upload = multer({
    storage: memoryStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB per file
        files: 20, // Max 20 files
        fields: 100, // Max 100 form fields
        fieldSize: 2 * 1024 * 1024 // 2MB per field
    }
});

// Function to upload file to GridFS and return file info
const uploadToGridFS = (fileBuffer, filename, mimetype) => {
    return new Promise((resolve, reject) => {
        if (!gfsBucket) {
            return reject(new Error('GridFS not initialized'));
        }

        const uploadStream = gfsBucket.openUploadStream(filename, {
            metadata: {
                mimetype: mimetype,
                uploadedAt: new Date()
            }
        });

        uploadStream.on('error', reject);
        uploadStream.on('finish', () => {
            resolve({
                fileId: uploadStream.id.toString(), // Use uploadStream.id instead of file._id
                filename: filename,
                size: uploadStream.bytesWritten,
                mimetype: mimetype,
                uploadedAt: new Date()
            });
        });

        uploadStream.end(fileBuffer);
    });
};

// Function to get file from GridFS
const getFileFromGridFS = (fileId) => {
    return new Promise((resolve, reject) => {
        if (!gfsBucket) {
            return reject(new Error('GridFS not initialized'));
        }

        // Handle both string and ObjectId
        const objectId = typeof fileId === 'string' ? new mongoose.Types.ObjectId(fileId) : fileId;
        const downloadStream = gfsBucket.openDownloadStream(objectId);

        downloadStream.on('error', reject);

        const chunks = [];
        downloadStream.on('data', (chunk) => chunks.push(chunk));
        downloadStream.on('end', () => {
            resolve(Buffer.concat(chunks));
        });
    });
};

// Function to delete file from GridFS
const deleteFileFromGridFS = (fileId) => {
    return new Promise((resolve, reject) => {
        if (!gfsBucket) {
            return reject(new Error('GridFS not initialized'));
        }

        // Handle both string and ObjectId
        const objectId = typeof fileId === 'string' ? new mongoose.Types.ObjectId(fileId) : fileId;
        gfsBucket.delete(objectId, (error) => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
};

module.exports = {
    upload,
    uploadToGridFS,
    getFileFromGridFS,
    deleteFileFromGridFS,
    getGridFSBucket: () => gfsBucket
};