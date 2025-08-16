# 🏠 Real Estate API

A comprehensive RESTful API for real estate management with MongoDB, JWT authentication, and role-based access control.

## 🚀 Features

- **Role-based Authentication**: User, Agent, Admin roles
- **Property Management**: CRUD operations with image uploads
- **Inquiry System**: Property inquiries and responses
- **MongoDB GridFS**: File storage in database
- **JWT Security**: Token-based authentication
- **Advanced Filtering**: Search, pagination, sorting
- **Error Handling**: Comprehensive error responses

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: MongoDB GridFS
- **Security**: bcryptjs for password hashing

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- npm or yarn

## ⚡ Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd real-estate-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**

   - Copy `.env.example` to `.env`
   - Update MongoDB connection string
   - Set JWT secret and admin credentials

4. **Start the server**

   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

5. **API will be running on**
   ```
   http://localhost:5000
   ```

## 🔐 Authentication & Roles

### **Admin (Hardcoded)**

- **Email**: `admin@realestate.com`
- **Password**: `Admin@123456`
- **Permissions**: Full system access

### **Agent (Registration Required)**

- **Registration**: `POST /api/auth/register/agent`
- **Permissions**: Manage own properties, view inquiries

### **User/Buyer (Registration Required)**

- **Registration**: `POST /api/auth/register/user`
- **Permissions**: View properties, send inquiries

## 📚 API Endpoints

### **Authentication**

```
POST /api/auth/register/user     - Register user/buyer
POST /api/auth/register/agent    - Register agent
POST /api/auth/login             - Login (all roles)
GET  /api/auth/profile           - Get profile
PUT  /api/auth/profile           - Update profile
GET  /api/auth/users             - Get all users (Admin only)
DELETE /api/auth/users/:id       - Delete user (Admin only)
```

### **Properties**

```
GET    /api/properties           - Get all properties (public)
GET    /api/properties/:id       - Get single property
POST   /api/properties           - Create property (Agent/Admin)
PUT    /api/properties/:id       - Update property (Owner/Admin)
DELETE /api/properties/:id       - Delete property (Owner/Admin)
GET    /api/properties/image/:fileId - Get property image
```

### **Inquiries**

```
POST /api/inquiries              - Create inquiry (Authenticated)
GET  /api/inquiries              - Get inquiries (Agent/Admin)
GET  /api/inquiries/my           - Get my inquiries (User)
GET  /api/inquiries/:id          - Get single inquiry
POST /api/inquiries/:id/respond  - Respond to inquiry (Agent/Admin)
PUT  /api/inquiries/:id/status   - Update status (Agent/Admin)
```

## 🔧 Environment Variables

```env
# Server Configuration
NODE_ENV=development
PORT=5000
PRODUCTION_URL=

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Admin Credentials
ADMIN_EMAIL=admin@realestate.com
ADMIN_PASSWORD=Admin@123456
```

## 📝 Request Examples

### **Register Agent**

```bash
curl -X POST http://localhost:5000/api/auth/register/agent \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Agent",
    "email": "agent@example.com",
    "password": "password123",
    "phone": "+1234567890"
  }'
```

### **Login**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "agent@example.com",
    "password": "password123"
  }'
```

### **Create Property (with images)**

```bash
curl -X POST http://localhost:5000/api/properties \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F 'title=Beautiful Villa' \
  -F 'description=Spacious villa with garden' \
  -F 'price=500000' \
  -F 'type=villa' \
  -F 'location={"address":"123 Main St","city":"New York","state":"NY","zipCode":"10001"}' \
  -F 'features={"bedrooms":4,"bathrooms":3,"area":2500,"parking":true}' \
  -F 'images=@image1.jpg' \
  -F 'images=@image2.jpg'
```

### **Get Properties with Filters**

```bash
curl "http://localhost:5000/api/properties?type=villa&minPrice=300000&maxPrice=600000&city=New York&page=1&limit=10"
```

## 🗂️ Project Structure

```
real-estate-api/
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── propertyController.js
│   └── inquiryController.js
├── models/              # MongoDB models
│   ├── User.js
│   ├── Property.js
│   └── Inquiry.js
├── routes/              # API routes
│   ├── auth.js
│   ├── properties.js
│   └── inquiries.js
├── middlewares/         # Custom middlewares
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorHandler.js
├── utils/               # Utility functions
│   ├── pagination.js
│   ├── fileUpload.js
│   └── emailService.js
├── config/              # Configuration files
│   ├── config.js
│   ├── db.js
│   └── cloudStorage.js
├── app.js               # Express app setup
├── server.js            # Server entry point
└── .env                 # Environment variables
```

## 🚦 Response Format

### **Success Response**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### **Error Response**

```json
{
  "success": false,
  "message": "Error description"
}
```

### **Paginated Response**

```json
{
  "success": true,
  "data": {
    "properties": [...],
    "pagination": {
      "current": 1,
      "pages": 5,
      "total": 50,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## 🔍 Property Filters

- **Search**: `search=villa` (searches title, description, address)
- **Type**: `type=apartment|house|villa|office|shop|land`
- **Status**: `status=available|sold|rented|pending`
- **Location**: `city=New York&state=NY`
- **Price Range**: `minPrice=100000&maxPrice=500000`
- **Area Range**: `minArea=1000&maxArea=3000`
- **Features**: `bedrooms=3&bathrooms=2&parking=true&furnished=false`
- **Sorting**: `sortBy=price&sortOrder=asc`
- **Pagination**: `page=1&limit=10`

## 🛡️ Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Role-based Access**: Different permissions per role
- **Input Validation**: Mongoose schema validation
- **File Upload Security**: Type and size validation
- **Error Handling**: No sensitive data exposure

## 📱 File Upload

- **Storage**: MongoDB GridFS
- **Supported Types**: JPEG, PNG, WebP
- **Max Size**: 5MB per file
- **Max Files**: 10 images per property
- **Access**: `/api/properties/image/:fileId`

## 🚀 Deployment

1. **Set environment variables**
2. **Update MongoDB connection**
3. **Set production URL**
4. **Deploy to your platform**

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📞 Support

For support, email support@realestate.com or create an issue.
