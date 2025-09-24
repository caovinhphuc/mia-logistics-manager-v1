# 🚀 MIA Logistics Manager - Backend API

Backend API cho hệ thống quản lý logistics MIA với đầy đủ tính năng authentication, authorization và quản lý dữ liệu.

## 📋 Yêu cầu hệ thống

- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0
- **MongoDB**: >= 5.0.0
- **Redis**: >= 6.0.0 (tùy chọn, cho caching)

## 🚀 Cài đặt và chạy

### 1. Clone repository

```bash
git clone https://github.com/mia-logistics/mia-logistics-manager.git
cd mia-logistics-manager/server
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình environment variables

```bash
cp env.example .env
```

Chỉnh sửa file `.env` với thông tin của bạn:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/mia-logistics

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRE=30d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@mia-logistics.com
```

### 4. Chạy server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📁 Cấu trúc dự án

```
server/
├── src/
│   ├── controllers/          # API controllers
│   │   └── authController.js
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── models/              # Database models
│   │   └── User.js
│   ├── routes/              # API routes
│   │   └── authRoutes.js
│   ├── utils/               # Utility functions
│   │   ├── catchAsync.js
│   │   ├── appError.js
│   │   └── email.js
│   ├── views/               # Email templates
│   │   └── email/
│   ├── app.js               # Express app configuration
│   └── server.js            # Server entry point
├── uploads/                 # File uploads
├── logs/                    # Log files
├── .env                     # Environment variables
├── env.example              # Environment variables example
├── package.json
└── README.md
```

## 🔐 Authentication API

### Đăng ký

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+84901234567",
  "role": "customer"
}
```

### Đăng nhập

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Lấy thông tin user

```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Cập nhật profile

```http
PATCH /api/auth/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+84901234567"
}
```

### Đổi mật khẩu

```http
PATCH /api/auth/update-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword",
  "confirmPassword": "newpassword"
}
```

### Quên mật khẩu

```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

### Reset mật khẩu

```http
PATCH /api/auth/reset-password/:token
Content-Type: application/json

{
  "password": "newpassword",
  "confirmPassword": "newpassword"
}
```

### Xác thực email

```http
GET /api/auth/verify-email/:token
```

### Refresh token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token_here"
}
```

## 🔒 Security Features

### JWT Authentication

- Access tokens với expiration
- Refresh tokens cho session management
- Token blacklisting (có thể implement)

### Password Security

- Bcrypt hashing với salt rounds
- Password strength validation
- Account locking sau failed attempts

### Rate Limiting

- API rate limiting
- Auth endpoint rate limiting
- IP-based limiting

### Data Sanitization

- NoSQL injection protection
- XSS protection
- Parameter pollution prevention

### Security Headers

- Helmet.js security headers
- CORS configuration
- Content Security Policy

## 📊 Database Models

### User Model

```javascript
{
  email: String (required, unique)
  password: String (required, hashed)
  firstName: String (required)
  lastName: String (required)
  phone: String (optional)
  avatar: String (optional)
  role: String (enum: admin, manager, driver, customer, guest)
  permissions: [String]
  isActive: Boolean (default: true)
  isEmailVerified: Boolean (default: false)
  preferences: Object
  createdAt: Date
  updatedAt: Date
}
```

## 🎯 Role-Based Access Control (RBAC)

### Roles

- **admin**: Full system access
- **manager**: Management functions
- **driver**: Delivery operations
- **customer**: Order management
- **guest**: Limited access

### Permissions

- `read:users`, `write:users`, `delete:users`
- `read:orders`, `write:orders`, `delete:orders`
- `read:vehicles`, `write:vehicles`, `delete:vehicles`
- `read:routes`, `write:routes`, `delete:routes`
- `read:analytics`, `write:analytics`
- `read:settings`, `write:settings`

## 📧 Email System

### Templates

- Welcome email
- Email verification
- Password reset
- Order notifications

### Configuration

- SMTP support
- SendGrid integration
- HTML email templates với Pug

## 🧪 Testing

```bash
# Chạy tất cả tests
npm test

# Chạy tests với watch mode
npm run test:watch

# Chạy tests với coverage
npm run test:coverage
```

## 🔧 Development

### Scripts

```bash
npm run dev          # Development server với nodemon
npm run start        # Production server
npm run lint         # ESLint checking
npm run lint:fix     # ESLint auto-fix
npm run format       # Prettier formatting
npm run seed         # Seed database
```

### Code Style

- ESLint configuration
- Prettier formatting
- Consistent naming conventions
- JSDoc documentation

## 🚀 Deployment

### Docker

```bash
# Build image
npm run docker:build

# Run container
npm run docker:run
```

### Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-mongodb-uri
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
EMAIL_HOST=your-smtp-host
EMAIL_USERNAME=your-email
EMAIL_PASSWORD=your-password
```

## 📊 Monitoring & Logging

### Health Check

```http
GET /health
```

### Logging

- Request logging với Morgan
- Error logging
- Custom log levels
- Log rotation

## 🔧 Configuration

### Environment Variables

- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRE`: JWT expiration time
- `EMAIL_HOST`: SMTP host
- `EMAIL_USERNAME`: SMTP username
- `EMAIL_PASSWORD`: SMTP password

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB connection failed**: Kiểm tra MONGODB_URI
2. **JWT errors**: Kiểm tra JWT_SECRET
3. **Email not sending**: Kiểm tra email configuration
4. **CORS errors**: Kiểm tra CORS_ORIGIN

### Debug Mode

```bash
DEBUG=* npm run dev
```

## 📚 API Documentation

### Response Format

```javascript
// Success response
{
  "success": true,
  "data": { ... },
  "message": "Success message"
}

// Error response
{
  "success": false,
  "message": "Error message",
  "statusCode": 400
}
```

### Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `429`: Too Many Requests
- `500`: Internal Server Error

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- GitHub Issues
- Documentation
- Community Forum

---

## 🎉 Kết luận

MIA Logistics Manager Backend API cung cấp:

- ✅ JWT Authentication với refresh tokens
- ✅ Role-Based Access Control (RBAC)
- ✅ Comprehensive security features
- ✅ Email system với templates
- ✅ Input validation và sanitization
- ✅ Rate limiting và error handling
- ✅ MongoDB integration
- ✅ Production-ready configuration

Sẵn sàng cho production với đầy đủ tính năng bảo mật và performance tối ưu!
