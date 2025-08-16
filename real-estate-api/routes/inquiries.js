const express = require('express');
const {
  createInquiry,
  getInquiries,
  getMyInquiries,
  getInquiry,
  respondToInquiry,
  updateInquiryStatus
} = require('../controllers/inquiryController');


const router = express.Router();


const { protect } = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');
const checkOwnership = require('../middlewares/ownershipMiddleware');

// Inquiry APIs
router.post('/', protect, checkRole(['admin', 'user']), createInquiry);
router.get('/my', protect, checkRole(['admin', 'user']), getMyInquiries);
router.get('/:id', protect, checkRole(['admin', 'agent', 'user']), checkOwnership('Inquiry'), getInquiry);

router.get('/', protect, checkRole(['admin', 'agent']), checkOwnership('Inquiry'), getInquiries);
router.post('/:id/respond', protect, checkRole(['admin', 'agent']), checkOwnership('Inquiry'), respondToInquiry);
router.put('/:id/status', protect, checkRole(['admin', 'agent']), checkOwnership('Inquiry'), updateInquiryStatus);

module.exports = router;