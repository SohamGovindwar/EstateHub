const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');
const { isBlacklisted } = require('../utils/tokenBlacklist');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Check if token is blacklisted
    if (isBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: 'Token has been invalidated. Please login again.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);

    // Handle admin user (hardcoded)
    if (decoded.id === 'admin') {
      req.user = {
        id: 'admin',
        email: config.ADMIN_EMAIL,
        role: 'admin'
      };
      return next();
    }

    // Find user in database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid. User not found.'
      });
    }

    req.user = {
      id: user._id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token is not valid.'
    });
  }
};

// Optional auth - doesn't require token but sets user if provided
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next();
    }

    // Check if token is blacklisted
    if (isBlacklisted(token)) {
      return next(); // Continue without user for optional auth
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    if (decoded.id === 'admin') {
      req.user = {
        id: 'admin',
        email: config.ADMIN_EMAIL,
        role: 'admin'
      };
    } else {
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = {
          id: user._id,
          email: user.email,
          role: user.role
        };
      }
    }

    next();
  } catch (error) {
    // If token is invalid, continue without user
    next();
  }
};

module.exports = { protect, optionalAuth };