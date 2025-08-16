const mongoose = require('mongoose');
// Ownership middleware for Property and Inquiry
module.exports = function(modelName) {
  return async (req, res, next) => {
    const id = req.params.id;
    let Model;
    try {
      Model = require(`../models/${modelName}`);
    } catch (err) {
      return res.status(500).json({ message: 'Model not found.' });
    }
    let resource = null;
    // Try ObjectId
    if (mongoose.Types.ObjectId.isValid(id)) {
      resource = await Model.findById(id);
    }
    // Try numeric id
    if (!resource && !isNaN(Number(id))) {
      resource = await Model.findOne({ id: Number(id) });
    }
    // Try custom string id
    if (!resource) {
      resource = await Model.findOne({ customId: id });
    }
    if (!resource) {
      return res.status(404).json({ message: `${modelName} not found.` });
    }
    // Admin can access any resource
    if (req.user.role === 'admin') {
      return next();
    }

    // Check ownership for non-admin users
    if (resource.createdBy) {
      const resourceCreatorId = resource.createdBy.toString();
      const userId = req.user.id.toString();
      
      console.log('Ownership check:', {
        resourceCreatorId,
        userId,
        userRole: req.user.role,
        match: resourceCreatorId === userId
      });
      
      if (resourceCreatorId !== userId) {
        return res.status(403).json({ message: 'Not owner or admin.' });
      }
    }
    next();
  };
};
