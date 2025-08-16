// Token blacklist utility
const blacklistedTokens = new Set();

// Add token to blacklist
const addToBlacklist = (token) => {
  blacklistedTokens.add(token);
  console.log(`Token blacklisted: ${token.substring(0, 20)}...`);
};

// Check if token is blacklisted
const isBlacklisted = (token) => {
  return blacklistedTokens.has(token);
};

// Get blacklist size (for debugging)
const getBlacklistSize = () => {
  return blacklistedTokens.size;
};

// Clear expired tokens (optional cleanup)
const clearExpiredTokens = () => {
  // In a real app, you'd decode JWT and check expiration
  // For now, we'll keep it simple
  console.log(`Blacklist contains ${blacklistedTokens.size} tokens`);
};

module.exports = {
  addToBlacklist,
  isBlacklisted,
  getBlacklistSize,
  clearExpiredTokens
};