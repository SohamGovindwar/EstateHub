// Pagination utility functions
const getPagination = (page = 1, limit = 10) => {
  const currentPage = Math.max(1, parseInt(page));
  const pageSize = Math.max(1, Math.min(100, parseInt(limit)));
  const skip = (currentPage - 1) * pageSize;

  return {
    page: currentPage,
    limit: pageSize,
    skip
  };
};

const getPaginationData = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);

  return {
    current: page,
    pages: totalPages,
    total,
    hasNext: page < totalPages,
    hasPrev: page > 1,
    next: page < totalPages ? page + 1 : null,
    prev: page > 1 ? page - 1 : null
  };
};

// Advanced pagination with search and filters
const buildQuery = (filters = {}) => {
  const query = {};

  // Text search
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
      { 'location.address': { $regex: filters.search, $options: 'i' } },
      { 'location.city': { $regex: filters.search, $options: 'i' } }
    ];
  }

  // Exact matches
  if (filters.type) query.type = filters.type;
  if (filters.status) query.status = filters.status;
  if (filters.city) query['location.city'] = new RegExp(filters.city, 'i');
  if (filters.state) query['location.state'] = new RegExp(filters.state, 'i');

  // Range filters
  if (filters.minPrice || filters.maxPrice) {
    query.price = {};
    if (filters.minPrice) query.price.$gte = Number(filters.minPrice);
    if (filters.maxPrice) query.price.$lte = Number(filters.maxPrice);
  }

  if (filters.minArea || filters.maxArea) {
    query['features.area'] = {};
    if (filters.minArea) query['features.area'].$gte = Number(filters.minArea);
    if (filters.maxArea) query['features.area'].$lte = Number(filters.maxArea);
  }

  // Exact number matches
  if (filters.bedrooms) query['features.bedrooms'] = Number(filters.bedrooms);
  if (filters.bathrooms) query['features.bathrooms'] = Number(filters.bathrooms);

  // Boolean filters
  if (filters.parking !== undefined) query['features.parking'] = filters.parking === 'true';
  if (filters.furnished !== undefined) query['features.furnished'] = filters.furnished === 'true';

  return query;
};

// Sort options
const getSortOptions = (sortBy = 'createdAt', sortOrder = 'desc') => {
  const validSortFields = ['createdAt', 'updatedAt', 'price', 'features.area', 'title'];
  const validSortOrders = ['asc', 'desc'];

  const field = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const order = validSortOrders.includes(sortOrder) ? sortOrder : 'desc';

  return { [field]: order === 'desc' ? -1 : 1 };
};

module.exports = {
  getPagination,
  getPaginationData,
  buildQuery,
  getSortOptions
};