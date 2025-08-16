require('dotenv').config();

// Centralized configuration
const config = {
    // Environment
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Port with fallback
    PORT: process.env.PORT || 5000,

    // Base URL with fallback logic
    getBaseUrl() {
        if (process.env.PRODUCTION_URL && process.env.PRODUCTION_URL.trim() !== '') {
            return process.env.PRODUCTION_URL;
        }
        return `http://localhost:${this.PORT}`;
    },

    // Database
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/real-estate-db',

    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',

    // Admin Credentials
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@realestate.com',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@123456',

    // File Upload Configuration
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
    UPLOAD_PATH: 'uploads/',

    // Helper methods
    isDevelopment() {
        return this.NODE_ENV === 'development';
    },

    isProduction() {
        return this.NODE_ENV === 'production';
    }
};

module.exports = config;