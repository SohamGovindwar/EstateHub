const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');

// Create inquiry
const createInquiry = async (req, res) => {
  try {
    const { propertyId, message, contactInfo } = req.body;

    // Check if property exists by custom id
    const property = await Property.findOne({ id: Number(propertyId) });
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Generate next id
    const lastInquiry = await Inquiry.findOne({}, {}, { sort: { id: -1 } });
    const nextId = lastInquiry ? lastInquiry.id + 1 : 1;

    let userId = null;
    if (req.user && req.user.id) {
      userId = req.user.id === 'admin' ? '000000000000000000000000' : req.user.id;
    }
    await Inquiry.create({
      id: nextId,
      property: Number(propertyId),
      user: userId,
      message,
      contactInfo
    });

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully.'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get all inquiries (for agents/admins)
const getInquiries = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      propertyId
    } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (propertyId) filter.property = Number(propertyId);

    // If user is agent, only show inquiries for their properties
    if (req.user.role === 'agent') {
      const agentProperties = await Property.find({ createdBy: req.user.id }).select('id');
      const propertyIds = agentProperties.map(p => p.id);
      filter.property = { $in: propertyIds };
    }

    const skip = (page - 1) * limit;

    const inquiries = await Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      message: 'Inquiries successfully fetched.',
      data: inquiries
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get user's own inquiries
const getMyInquiries = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status
    } = req.query;

    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const inquiries = await Inquiry.find(filter)
      .populate([
        { path: 'property', select: 'title price type location' },
        { path: 'response.respondedBy', select: 'name email' }
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Inquiry.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        inquiries,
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

// Get single inquiry
const getInquiry = async (req, res) => {
  try {
    let inquiry;
    if (!isNaN(Number(req.params.id))) {
      inquiry = await Inquiry.findOne({ id: Number(req.params.id) });
    } else {
      inquiry = await Inquiry.findById(req.params.id);
    }

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // If agent, only allow access to inquiries for their own properties
    if (req.user.role === 'agent') {
      const property = await Property.findOne({ id: inquiry.property });
      if (!property || property.createdBy.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this inquiry'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Inquiry successfully fetched.',
      data: inquiry
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Respond to inquiry (agents/admins only)
const respondToInquiry = async (req, res) => {
  try {
    const { message } = req.body;

    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check if user is the property agent (createdBy) or admin
    const property = await Property.findOne({ id: inquiry.property });
    const isAgent = property && property.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAgent && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to respond to this inquiry'
      });
    }

    inquiry.response = {
      message,
      respondedAt: new Date(),
      respondedBy: req.user.id
    };
    inquiry.status = 'responded';

    await inquiry.save();

    await inquiry.populate([
      { path: 'property', select: 'title price type location' },
      { path: 'user', select: 'name email' },
      { path: 'response.respondedBy', select: 'name email' }
    ]);

    res.status(200).json({
      success: true,
      message: 'Response sent successfully',
      data: { inquiry }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update inquiry status
const updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    let inquiry;
    if (!isNaN(Number(req.params.id))) {
      inquiry = await Inquiry.findOne({ id: Number(req.params.id) });
    } else {
      inquiry = await Inquiry.findById(req.params.id);
    }

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // If agent, only allow update for inquiries for their own properties
    if (req.user.role === 'agent') {
      const property = await Property.findOne({ id: inquiry.property });
      if (!property || property.createdBy.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this inquiry'
        });
      }
    }

    inquiry.status = status;
    await inquiry.save();

    res.status(200).json({
      success: true,
      message: 'Inquiry status updated successfully.'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createInquiry,
  getInquiries,
  getMyInquiries,
  getInquiry,
  respondToInquiry,
  updateInquiryStatus
};