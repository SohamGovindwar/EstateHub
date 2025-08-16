const mongoose = require('mongoose');
const Property = require('../models/Property');
const { uploadToGridFS, getFileFromGridFS, deleteFileFromGridFS } = require('../config/cloudStorage');
const { getPagination, getPaginationData, buildQuery, getSortOptions } = require('../utils/pagination');

// Helper function to handle admin user authorization
const isAuthorizedToModifyProperty = (property, user) => {
    // Admin can modify any property
    if (user.role === 'admin') {
        return true;
    }

    // Regular users can only modify their own properties
    // Handle both ObjectId and string comparisons
    const propertyCreatorId = property.createdBy.toString();
    const userId = user.id.toString();

    return propertyCreatorId === userId;
};

// Helper function to get user ID for database operations
const getUserIdForDatabase = (user) => {
    if (user.id === 'admin') {
        // For admin, create a new ObjectId each time or use a consistent one
        return new mongoose.Types.ObjectId();
    }
    return user.id;
};

// Helper function to format property response with full image URLs
const formatPropertyResponse = (property, req) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    return {
        id: property.id,
        title: property.title,
        description: property.description,
        type: property.type,
        status: property.status,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        areaSqFt: property.areaSqFt,
        yearBuilt: property.yearBuilt,
        location: property.location,
        images: property.images.map(img => ({
            fileId: img.fileId,
            filename: img.filename,
            url: `${baseUrl}/api/properties/image/${img.fileId}`
        })),
        contactPhone: property.contactPhone,
        contactEmail: property.contactEmail,
        availableFrom: property.availableFrom,
        createdBy: property.createdBy,
        viewCount: property.viewCount,
        isDeleted: property.isDeleted,
        deletedAt: property.deletedAt,
        formattedPrice: property.formattedPrice,
        fullAddress: property.fullAddress
    };
};

// Helper function to safely populate createdBy field
const populateCreatedBy = async (query) => {
    try {
        return await query.populate('createdBy', 'name email phone role');
    } catch (error) {
        // If populate fails (e.g., admin user not in User collection), return without populate
        console.log('Populate failed, returning without user details:', error.message);
        return await query;
    }
};

// Helper function to add user details to properties manually
const addUserDetailsToProperties = (properties) => {
    return properties.map(property => {
        const propertyObj = property.toObject();

        // If createdBy is not populated (admin case), add admin details
        if (propertyObj.createdBy && typeof propertyObj.createdBy === 'string') {
            propertyObj.createdBy = {
                _id: 'admin',
                name: 'System Administrator',
                email: 'admin@realestate.com',
                role: 'admin',
                phone: null
            };
        }

        return propertyObj;
    });
};

// Create property (Admin, Agent)
const createProperty = async (req, res) => {
    try {
        console.log('Files received:', req.files ? req.files.length : 0);
        console.log('Body received:', req.body);

        const {
            title,
            description,
            type,
            status,
            price,
            city,
            state,
            address,
            zipCode,
            country,
            bedrooms,
            bathrooms,
            areaSqFt,
            yearBuilt,
            contactPhone,
            contactEmail,
            availableFrom
        } = req.body;

        // Validate required fields
        if (!title || !description || !price || !city || !state || !address || !bedrooms || !bathrooms || !areaSqFt) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: title, description, price, city, state, address, bedrooms, bathrooms, areaSqFt'
            });
        }

        // Handle image uploads (upload.any() accepts all files)
        let images = [];

        console.log('Request files:', req.files);
        console.log('Request body keys:', Object.keys(req.body));

        if (req.files && req.files.length > 0) {
            console.log(`Received ${req.files.length} files`);

            // Filter files that are images and from 'images' field
            const imageFiles = req.files.filter(file => {
                console.log(`File: ${file.fieldname} - ${file.originalname} - ${file.mimetype}`);
                return file.fieldname === 'images' && file.mimetype.startsWith('image/');
            });

            console.log(`Found ${imageFiles.length} image files to process`);

            for (const file of imageFiles) {
                console.log(`Processing: ${file.originalname} (${file.size} bytes)`);

                try {
                    const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.originalname}`;
                    const fileData = await uploadToGridFS(file.buffer, filename, file.mimetype);
                    
                    images.push({
                        ...fileData,
                        isMain: images.length === 0 // First image is main by default
                    });
                    console.log(`Image uploaded to GridFS: ${filename}`);
                } catch (gridfsError) {
                    console.error('GridFS upload error:', gridfsError);
                    // Fallback to mock data if GridFS fails
                    const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.originalname}`;
                    const fileData = {
                        fileId: new Date().getTime().toString(),
                        filename: filename,
                        size: file.size,
                        mimetype: file.mimetype,
                        uploadedAt: new Date()
                    };
                    
                    images.push({
                        ...fileData,
                        isMain: images.length === 0
                    });
                    console.log(`Image processed (mock fallback): ${filename}`);
                }
            }

            console.log(`Successfully processed ${images.length} images`);
        } else {
            console.log('No files received');
        }

        // Handle admin user (string ID) vs regular users (ObjectId)
        const createdBy = getUserIdForDatabase(req.user);

        const propertyData = {
            title,
            description,
            type: type || 'house',
            status: status || 'available',
            price: Number(price),
            location: {
                city,
                state,
                address,
                zipCode,
                country: country || 'USA'
            },
            bedrooms: Number(bedrooms),
            bathrooms: Number(bathrooms),
            areaSqFt: Number(areaSqFt),
            images,
            createdBy: createdBy
        };

        // Add optional fields
        if (yearBuilt) propertyData.yearBuilt = Number(yearBuilt);
        if (contactPhone) propertyData.contactPhone = contactPhone;
        if (contactEmail) propertyData.contactEmail = contactEmail;
        if (availableFrom) propertyData.availableFrom = new Date(availableFrom);

        console.log('Creating property with data:', propertyData);

        // Clean up any existing documents with null IDs first
        try {
            const nullIdCount = await Property.countDocuments({ id: null });
            if (nullIdCount > 0) {
                console.log(`Found ${nullIdCount} documents with null IDs, cleaning up...`);
                await Property.deleteMany({ id: null });
                console.log('Cleaned up null ID documents');
            }
        } catch (cleanupError) {
            console.log('Cleanup error (non-critical):', cleanupError.message);
        }

        const property = await Property.create(propertyData);
        console.log('Property created successfully:', property);
        console.log('Property ID assigned:', property.id);

        // Only return a success message, do not include property data
        res.status(201).json({
            success: true,
            message: 'Property added successfully.'
        });
    } catch (error) {
        console.error('Property creation error:', error);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get all properties (Public)
const getProperties = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            type,
            status,
            city,
            state,
            minPrice,
            maxPrice,
            bedrooms,
            bathrooms,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search
        } = req.query;

        // Build filter object (exclude soft deleted)
        const filter = { isDeleted: false };
        // If agent, show only their own properties
        if (req.user && req.user.role === 'agent') {
            filter.createdBy = req.user.id;
        }
        // Users and admins see all properties
        if (type) filter.type = type;
        if (status) filter.status = status;
        if (city) filter['location.city'] = new RegExp(city, 'i');
        if (state) filter['location.state'] = new RegExp(state, 'i');

        // Price range
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        // Exact matches
        if (bedrooms) filter.bedrooms = Number(bedrooms);
        if (bathrooms) filter.bathrooms = Number(bathrooms);

        // Search functionality
        if (search) {
            filter.$text = { $search: search };
        }

        const { skip } = getPagination(page, limit);
        const sort = getSortOptions(sortBy, sortOrder);

        console.log('Searching properties with filter:', filter);
        console.log('Collection name:', Property.collection.name);

        const properties = await Property.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(Number(limit));

        console.log(`Found ${properties.length} properties in database`);
        if (properties.length > 0) {
            console.log('First property sample:', JSON.stringify(properties[0], null, 2));
        }

        const total = await Property.countDocuments(filter);
        console.log('Total properties count:', total);

        // Format properties with full image URLs
        const formattedProperties = properties.map(property => formatPropertyResponse(property, req));

        res.status(200).json({
            success: true,
            message: 'Properties successfully fetched.',
            data: formattedProperties
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get single property (Public - increments view count)
const getProperty = async (req, res) => {
    try {
        const { id } = req.params;

        // Find by numeric id
        let property = await Property.findOne({
            id: Number(id),
            isDeleted: false
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Increment view count
        await property.incrementViews();

        // Format response with full image URLs
        const formattedProperty = formatPropertyResponse(property, req);

        res.status(200).json(formattedProperty);
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Update property (Admin, Agent owner)
const updateProperty = async (req, res) => {
    try {
        const { id } = req.params;

        let property;
        if (mongoose.Types.ObjectId.isValid(id)) {
            property = await Property.findOne({ _id: id, isDeleted: false });
        } else {
            property = await Property.findOne({ id: Number(id), isDeleted: false });
        }

        if (!property) {
            property = await Property.findByCustomId ? Property.findByCustomId(id) : null;
        }

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check authorization using helper function
        if (!isAuthorizedToModifyProperty(property, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this property'
            });
        }

        const updateData = { ...req.body };

        // Handle location update
        if (updateData.city || updateData.state || updateData.address || updateData.zipCode || updateData.country) {
            updateData.location = {
                city: updateData.city || property.location.city,
                state: updateData.state || property.location.state,
                address: updateData.address || property.location.address,
                zipCode: updateData.zipCode || property.location.zipCode,
                country: updateData.country || property.location.country
            };

            // Handle coordinates
            if (updateData.latitude && updateData.longitude) {
                updateData.location.coordinates = {
                    latitude: Number(updateData.latitude),
                    longitude: Number(updateData.longitude)
                };
            }

            delete updateData.city;
            delete updateData.state;
            delete updateData.address;
            delete updateData.zipCode;
            delete updateData.country;
            delete updateData.latitude;
            delete updateData.longitude;
        }

        // Handle features update
        const featureFields = ['parking', 'garage', 'garden', 'pool', 'furnished', 'airConditioning', 'heating', 'fireplace', 'balcony', 'elevator', 'security', 'gym'];
        const hasFeatureUpdates = featureFields.some(field => updateData[field] !== undefined);

        if (hasFeatureUpdates) {
            updateData.features = { ...property.features };
            featureFields.forEach(field => {
                if (updateData[field] !== undefined) {
                    updateData.features[field] = updateData[field] === 'true';
                    delete updateData[field];
                }
            });
        }

        // Convert numeric fields
        const numericFields = ['price', 'bedrooms', 'bathrooms', 'areaSqFt', 'yearBuilt', 'floors', 'lotSize', 'propertyTax', 'hoaFees', 'priority'];
        numericFields.forEach(field => {
            if (updateData[field]) updateData[field] = Number(updateData[field]);
        });

        // Handle boolean fields
        if (updateData.isFeatured !== undefined) updateData.isFeatured = updateData.isFeatured === 'true';

        // Handle keywords
        if (updateData.keywords) {
            updateData.keywords = Array.isArray(updateData.keywords) ? updateData.keywords : updateData.keywords.split(',').map(k => k.trim());
        }

        // Handle dates
        if (updateData.availableFrom) updateData.availableFrom = new Date(updateData.availableFrom);

        let updatedProperty;
        if (mongoose.Types.ObjectId.isValid(id)) {
            updatedProperty = await Property.findByIdAndUpdate(
                property._id,
                updateData,
                { new: true, runValidators: true }
            ).populate('createdBy', 'name email phone role');
        } else {
            updatedProperty = await Property.findOneAndUpdate(
                { id: Number(id) },
                updateData,
                { new: true, runValidators: true }
            ).populate('createdBy', 'name email phone role');
        }

        if (updatedProperty) {
            res.status(200).json({
                success: true,
                message: 'Property updated successfully.'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Property could not be updated or was already removed.'
            });
        }
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Soft delete property (Admin, Agent owner)
const deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;

        let property;
        if (mongoose.Types.ObjectId.isValid(id)) {
            property = await Property.findOne({ _id: id, isDeleted: false });
        } else {
            property = await Property.findOne({ id: Number(id), isDeleted: false });
        }

        if (!property) {
            property = await Property.findByCustomId ? Property.findByCustomId(id) : null;
        }

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check authorization using helper function
        if (!isAuthorizedToModifyProperty(property, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this property'
            });
        }

        let deleteResult;
        if (mongoose.Types.ObjectId.isValid(id)) {
            deleteResult = await Property.deleteOne({ _id: property._id });
        } else {
            deleteResult = await Property.deleteOne({ id: Number(id) });
        }
        if (deleteResult.deletedCount === 1) {
            res.status(200).json({
                success: true,
                message: 'Property permanently deleted from database.'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Property could not be deleted or was already removed.'
            });
        }
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Restore soft-deleted property (Admin only)
const restoreProperty = async (req, res) => {
    try {
        const { id } = req.params;

        let property = await Property.findOne({
            _id: id,
            isDeleted: true
        });

        if (!property) {
            property = await Property.findOne({ id: id, isDeleted: true });
        }

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Deleted property not found'
            });
        }

        await property.restore();
        await property.populate('createdBy', 'name email phone role');

        res.status(200).json({
            success: true,
            message: 'Property restored successfully',
            data: { property }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Upload property images (Admin, Agent owner)
const uploadPropertyImages = async (req, res) => {
    try {
        const { id } = req.params;

        let property = await Property.findOne({
            _id: id,
            isDeleted: false
        });

        if (!property) {
            property = await Property.findByCustomId(id);
        }

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check authorization using helper function
        if (!isAuthorizedToModifyProperty(property, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload images for this property'
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No images provided'
            });
        }

        // Upload new images
        const newImages = [];
        for (const file of req.files) {
            const filename = `${Date.now()}-${file.originalname}`;
            const fileData = await uploadToGridFS(file.buffer, filename, file.mimetype);
            newImages.push({
                ...fileData,
                isMain: property.images.length === 0 && newImages.length === 0
            });
        }

        // Add to existing images
        property.images.push(...newImages);
        await property.save();

        res.status(200).json({
            success: true,
            message: `${newImages.length} image(s) uploaded successfully`,
            data: {
                newImages,
                totalImages: property.images.length
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Remove specific image (Admin, Agent owner)
const removePropertyImage = async (req, res) => {
    try {
        const { id, imageId } = req.params;

        let property = await Property.findOne({
            _id: id,
            isDeleted: false
        });

        if (!property) {
            property = await Property.findByCustomId(id);
        }

        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }

        // Check authorization using helper function
        if (!isAuthorizedToModifyProperty(property, req.user)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to remove images from this property'
            });
        }

        // Find image in property
        const imageIndex = property.images.findIndex(
            img => img.fileId.toString() === imageId
        );

        if (imageIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Image not found in this property'
            });
        }

        const wasMainImage = property.images[imageIndex].isMain;

        // Delete from GridFS
        await deleteFileFromGridFS(property.images[imageIndex].fileId);

        // Remove from property
        property.images.splice(imageIndex, 1);

        // If removed image was main, set first remaining image as main
        if (wasMainImage && property.images.length > 0) {
            property.images[0].isMain = true;
        }

        await property.save();

        res.status(200).json({
            success: true,
            message: 'Image removed successfully',
            data: {
                remainingImages: property.images.length
            }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get property image (Public)
const getPropertyImage = async (req, res) => {
    try {
        const { fileId } = req.params;

        try {
            // Try to get file from GridFS
            const fileBuffer = await getFileFromGridFS(fileId);
            
            // Set appropriate headers
            res.set('Content-Type', 'image/png'); // Default to PNG, could be improved to detect actual type
            res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
            res.send(fileBuffer);
        } catch (gridfsError) {
            console.log('GridFS retrieval failed, serving placeholder:', gridfsError.message);
            
            // Serve a simple placeholder image for development
            const placeholderSvg = `
                <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100%" height="100%" fill="#f0f0f0"/>
                    <text x="50%" y="50%" font-family="Arial" font-size="16" fill="#666" text-anchor="middle" dy=".3em">
                        Property Image
                        <tspan x="50%" dy="1.2em">ID: ${fileId}</tspan>
                    </text>
                </svg>
            `;
            
            res.set('Content-Type', 'image/svg+xml');
            res.set('Cache-Control', 'no-cache');
            res.send(placeholderSvg);
        }
    } catch (error) {
        console.error('Error in getPropertyImage:', error);
        res.status(404).json({
            success: false,
            message: `Image not found - ${req.originalUrl}`
        });
    }
};

// Upload general media files (Admin, Agent)
const uploadMedia = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files provided'
            });
        }

        const uploadedFiles = [];
        for (const file of req.files) {
            const filename = `${Date.now()}-${file.originalname}`;
            const fileData = await uploadToGridFS(file.buffer, filename, file.mimetype);
            uploadedFiles.push(fileData);
        }

        res.status(200).json({
            success: true,
            message: `${uploadedFiles.length} file(s) uploaded successfully`,
            data: { files: uploadedFiles }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Delete uploaded file (Admin, Agent)
const deleteUploadedFile = async (req, res) => {
    try {
        const { fileId } = req.params;

        await deleteFileFromGridFS(fileId);

        res.status(200).json({
            success: true,
            message: 'File deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createProperty,
    getProperties,
    getProperty,
    updateProperty,
    deleteProperty,
    restoreProperty,
    uploadPropertyImages,
    removePropertyImage,
    getPropertyImage,
    uploadMedia,
    deleteUploadedFile
};