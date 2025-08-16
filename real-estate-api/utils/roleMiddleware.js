const User = require('../models/User');
// ...existing code...

// Role-based access control for API endpoints
const allowAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(401).json({ success: false, message: 'Unauthenticated: Admin access required.' });
  }
  next();
};

const allowAgent = (req, res, next) => {
  if (!req.user || req.user.role !== 'agent') {
    return res.status(401).json({ success: false, message: 'Unauthenticated: Agent access required.' });
  }
  next();
};

const allowUser = (req, res, next) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(401).json({ success: false, message: 'Unauthenticated: User access required.' });
  }
  next();
};

// Business rules
// Admin: all APIs except posting inquiry
const adminCanAccess = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    // Block inquiry POST
    if (req.method === 'POST' && req.baseUrl.includes('/inquiries')) {
      return res.status(403).json({ success: false, message: 'Admin cannot post inquiries.' });
    }
    return next();
  }
  next();
};

// Agent: can create/edit/delete/update/view properties, but not post inquiry
const agentCanAccess = (req, res, next) => {
  if (req.user && req.user.role === 'agent') {
    if (req.method === 'POST' && req.baseUrl.includes('/inquiries')) {
      return res.status(403).json({ success: false, message: 'Agent cannot post inquiries.' });
    }
    return next();
  }
  next();
};

// User: can view and post inquiry
const userCanAccess = (req, res, next) => {
  if (req.user && req.user.role === 'user') {
    // Only allow view and post inquiry
    if (req.baseUrl.includes('/inquiries')) return next();
    // Block other actions
    return res.status(403).json({ success: false, message: 'User can only view and post inquiries.' });
  }
  next();
};

module.exports = {
  allowAdmin,
  allowAgent,
  allowUser
};
