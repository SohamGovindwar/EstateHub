const express = require('express');
const {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
  restoreProperty,
  uploadPropertyImages,
  removePropertyImage,
  getPropertyImage,
} = require('../controllers/propertyController');
const { protect } = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');
const checkOwnership = require('../middlewares/ownershipMiddleware');
const { upload } = require('../config/cloudStorage');

const router = express.Router();

// Property APIs
router.get('/', protect, checkRole(['admin', 'agent', 'user']), getProperties);
router.get('/image/:fileId', getPropertyImage); // Public route for images
router.get('/:id', protect, checkRole(['admin', 'agent', 'user']), getProperty);

router.post('/', protect, checkRole(['admin', 'agent']), createProperty);
router.put('/:id', protect, checkRole(['admin', 'agent']), checkOwnership('Property'), updateProperty);
router.delete('/:id', protect, checkRole(['admin', 'agent']), checkOwnership('Property'), deleteProperty);

router.patch('/:id/restore', protect, checkRole(['admin']), restoreProperty);

router.post('/:id/images', protect, checkRole(['admin', 'agent']), checkOwnership('Property'), upload.array('images', 10), uploadPropertyImages);
router.delete('/:id/images/:imageId', protect, checkRole(['admin', 'agent']), checkOwnership('Property'), removePropertyImage);

module.exports = router;