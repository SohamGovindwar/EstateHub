const mongoose = require('mongoose');


const inquirySchema = new mongoose.Schema({
  id: {
    type: Number,
    unique: true,
    required: true
  },
  property: {
    type: Number,
    required: [true, 'Property id is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  message: {
    type: String,
    required: [true, 'Inquiry message is required'],
    trim: true
  },
  contactInfo: {
    name: {
      type: String,
      required: [true, 'Contact name is required']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required']
    }
  },
  status: {
    type: String,
    enum: ['pending', 'responded', 'closed'],
    default: 'pending'
  },
  response: {
    message: String,
    respondedAt: Date,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
inquirySchema.index({ property: 1, status: 1 });
inquirySchema.index({ user: 1 });

module.exports = mongoose.model('Inquiry', inquirySchema);