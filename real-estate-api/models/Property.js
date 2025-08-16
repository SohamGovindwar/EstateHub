const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // Basic Information
  id: {
    type: Number,
    unique: true
  },
  title: {
    type: String,
    required: [true, 'Property title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Property description is required']
  },
  type: {
    type: String,
    required: [true, 'Property type is required'],
    enum: ['apartment', 'house', 'villa', 'office', 'shop', 'land', 'condo', 'townhouse',],
    default: 'house'
  },
  status: {
    type: String,
    enum: ['available', 'sold', 'rented', 'pending'],
    default: 'available'
  },
  price: {
    type: Number,
    required: [true, 'Property price is required'],
    min: [0, 'Price cannot be negative']
  },

  // Location Details
  location: {
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    zipCode: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      default: 'India',
      trim: true
    }
  },

  // Property Features
  bedrooms: {
    type: Number,
    required: [true, 'Number of bedrooms is required'],
    min: [0, 'Bedrooms cannot be negative']
  },
  bathrooms: {
    type: Number,
    required: [true, 'Number of bathrooms is required'],
    min: [0, 'Bathrooms cannot be negative']
  },
  areaSqFt: {
    type: Number,
    required: [true, 'Property area in sq ft is required'],
    min: [1, 'Area must be at least 1 sq ft']
  },

  // Optional Details
  yearBuilt: {
    type: Number,
    min: [1800, 'Year built cannot be before 1800'],
    max: [new Date().getFullYear() + 5, 'Year built cannot be more than 5 years in the future']
  },

  // Media
  images: [{
    fileId: {
      type: String, // Store as string to avoid BSON issues
      required: true
    },
    filename: String,
    size: Number,
    mimetype: String,
    isMain: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Contact Info
  contactPhone: {
    type: String,
    trim: true
  },
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true
  },

  // Availability
  availableFrom: {
    type: Date
  },

  // System Fields
  createdBy: {
    type: mongoose.Schema.Types.Mixed, // Allow both ObjectId and string for admin
    ref: 'User',
    required: true
  },
  viewCount: {
    type: Number,
    default: 0
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for optimal performance
propertySchema.index({ 'location.city': 1, type: 1, status: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ createdBy: 1 });
propertySchema.index({ isDeleted: 1 });
propertySchema.index({ bedrooms: 1, bathrooms: 1 });
propertySchema.index({ createdAt: -1 });

// Text search index
propertySchema.index({
  title: 'text',
  description: 'text',
  'location.address': 'text',
  'location.city': 'text'
});

// Virtual for formatted price
propertySchema.virtual('formattedPrice').get(function () {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(this.price);
});

// Virtual for full address
propertySchema.virtual('fullAddress').get(function () {
  return `${this.location.address}, ${this.location.city}, ${this.location.state}${this.location.zipCode ? ' ' + this.location.zipCode : ''}`;
});

// Virtual for main image
propertySchema.virtual('mainImage').get(function () {
  const mainImg = this.images.find(img => img.isMain);
  return mainImg || this.images[0] || null;
});

// Method to get images with URLs
propertySchema.methods.getImagesWithUrls = function (baseUrl) {
  return this.images.map(image => ({
    ...image.toObject(),
    url: `${baseUrl}/api/properties/image/${image.fileId}`,
    dataUrl: `${baseUrl}/api/properties/image/${image.fileId}` // Same URL for now
  }));
};

// Method to soft delete
propertySchema.methods.softDelete = function (deletedBy = null) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Method to restore
propertySchema.methods.restore = function () {
  this.isDeleted = false;
  this.deletedAt = null;
  return this.save();
};

// Method to increment view count
propertySchema.methods.incrementViews = function () {
  this.viewCount += 1;
  return this.save();
};

// Static method to find by custom ID
propertySchema.statics.findByCustomId = function (customId) {
  return this.findOne({ id: customId, isDeleted: false });
};

// Pre-save middleware to ensure only one main image
// Pre-save middleware to auto-increment ID and ensure only one main image
propertySchema.pre('save', async function (next) {
  // Auto-increment ID for new properties
  if (this.isNew && (this.id === undefined || this.id === null)) {
    try {
      console.log('Auto-incrementing ID for new property...');
      const lastProperty = await this.constructor.findOne(
        { id: { $ne: null } }, // Exclude null IDs
        {},
        { sort: { id: -1 } }
      );

      const nextId = lastProperty ? lastProperty.id + 1 : 1;
      this.id = nextId;
      console.log('Assigned ID:', nextId);
    } catch (error) {
      console.error('Error in pre-save ID assignment:', error);
      return next(error);
    }
  }

  // Ensure only one main image
  if (this.images && this.images.length > 0) {
    const mainImages = this.images.filter(img => img.isMain);
    if (mainImages.length === 0) {
      // Set first image as main if no main image exists
      this.images[0].isMain = true;
    } else if (mainImages.length > 1) {
      // Ensure only one main image
      this.images.forEach((img, index) => {
        img.isMain = index === 0;
      });
    }
  }
  next();
});

module.exports = mongoose.model('Property', propertySchema);