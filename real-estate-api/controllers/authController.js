// ...existing code...
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const config = require('../config/config');

// Register Buyer/User
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create new user with 'user' role
    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
      phone
    });

    // Generate token
    const token = user.generateToken();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        },
        token
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Register Agent
const registerAgent = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Agent already exists with this email'
      });
    }

    // Create new agent with 'agent' role
    const agent = await User.create({
      name,
      email,
      password,
      role: 'agent',
      phone
    });

    // Generate token
    const token = agent.generateToken();

    res.status(201).json({
      success: true,
      message: 'Agent registered successfully',
      data: {
        user: {
          id: agent._id,
          name: agent.name,
          email: agent.email,
          role: agent.role,
          phone: agent.phone
        },
        token
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Universal Login (User/Agent/Admin)
const login = async (req, res) => {
  try {
    // Debug: Log what we're receiving
    console.log('Request body:', req.body);
    console.log('Content-Type:', req.headers['content-type']);

    const { email, password } = req.body;

    // Check if email and password provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
        debug: {
          receivedBody: req.body,
          contentType: req.headers['content-type']
        }
      });
    }

    // Check for hardcoded admin credentials first
    if (email === config.ADMIN_EMAIL && password === config.ADMIN_PASSWORD) {
      // Create admin token without database user
      const adminToken = require('jsonwebtoken').sign(
        {
          id: 'admin',
          email: config.ADMIN_EMAIL,
          role: 'admin'
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN }
      );

      return res.status(200).json({
        success: true,
        message: 'Admin login successful',
        data: {
          user: {
            id: 'admin',
            name: 'System Administrator',
            email: config.ADMIN_EMAIL,
            role: 'admin',
            phone: null
          },
          token: adminToken
        }
      });
    }

    // Find user/agent in database
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = user.generateToken();

    res.status(200).json({
      success: true,
      message: `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} login successful`,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        },
        token
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get current user profile
// Get current user profile (Users and Agents only)
const getProfile = async (req, res) => {
  try {
    // Admin cannot access profile
    if (req.user.id === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin profile not available. Use logout to end session.'
      });
    }

    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Logout user (invalidate token automatically)
const logout = async (req, res) => {
  try {
    // Get token from request headers
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'No token provided for logout'
      });
    }

    // Add token to blacklist
    const { addToBlacklist } = require('../utils/tokenBlacklist');
    addToBlacklist(token);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: {
        message: 'Token has been invalidated automatically',
        user: req.user ? {
          email: req.user.email,
          role: req.user.role
        } : null
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update user profile (not available for admin)
const updateProfile = async (req, res) => {
  try {
    // Admin cannot update profile
    if (req.user.id === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin profile cannot be updated'
      });
    }

    const { name, phone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Admin only - Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role } = req.query;

    const filter = {};
    if (role && role !== 'all') filter.role = role;

    const skip = (page - 1) * limit;

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          current: Number(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Admin only - Delete user
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  registerUser,
  registerAgent,
  login,
  logout,
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser
};