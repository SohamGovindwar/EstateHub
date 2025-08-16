const express = require('express');
const { uploadMedia, deleteUploadedFile } = require('../controllers/propertyController');
const { protect } = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');
const { upload } = require('../config/cloudStorage');

const router = express.Router();

// Upload media files (Admin, Agent)
router.post('/', protect, checkRole(['admin', 'agent']), upload.array('files', 20), uploadMedia);

// Delete uploaded file (Admin, Agent)
router.delete('/:fileId', protect, checkRole(['admin', 'agent']), deleteUploadedFile);

module.exports = router;