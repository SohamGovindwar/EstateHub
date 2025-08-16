const express = require('express');
const {
  registerUser,
  registerAgent,
  login,
  logout,
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/roleMiddleware');

const router = express.Router();


// Public routes for user and agent registration/login
// Public authentication APIs
router.post('/register/user', registerUser);
router.post('/register/agent', registerAgent);
router.post('/login', login);

// Protected routes
router.post('/logout', protect, checkRole(['admin', 'agent', 'user']), logout);
router.get('/profile', protect, checkRole(['admin', 'agent', 'user']), getProfile);
router.put('/profile', protect, checkRole(['admin', 'agent', 'user']), updateProfile);

// Admin only routes
router.get('/users', protect, checkRole(['admin']), getAllUsers);
router.delete('/users/:id', protect, checkRole(['admin']), deleteUser);

module.exports = router;