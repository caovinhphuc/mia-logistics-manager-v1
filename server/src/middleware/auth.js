const jwt = require('jsonwebtoken');
const googleSheetsService = require('../services/googleSheetsService');
const { promisify } = require('util');

// Verify JWT token
const verifyToken = promisify(jwt.verify);

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // Verify token
    const decoded = await verifyToken(token, process.env.JWT_SECRET);

    // Get user from Google Sheets
    const users = await googleSheetsService.getAllRecords('Users');
    const user = users.find((u) => u.id === decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is valid but user no longer exists.',
      });
    }

    // Check if user is active
    if (user.isActive === false || user.isActive === 'false') {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    // Check if account is locked
    if (user.isLocked === true || user.isLocked === 'true') {
      return res.status(401).json({
        success: false,
        message: 'Account is temporarily locked due to too many failed login attempts.',
      });
    }

    // Grant access to protected route
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.',
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.',
    });
  }
};

// Authorization middleware - check if user has required role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }

    next();
  };
};

// Permission middleware - check if user has required permission
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!req.user.hasPermission(permission)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required permission: ${permission}`,
      });
    }

    next();
  };
};

// Permission middleware - check if user has any of the required permissions
const requireAnyPermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!req.user.hasAnyPermission(permissions)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required permission: ${permissions.join(' or ')}`,
      });
    }

    next();
  };
};

// Permission middleware - check if user has all required permissions
const requireAllPermissions = (...permissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!req.user.hasAllPermissions(permissions)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required permissions: ${permissions.join(' and ')}`,
      });
    }

    next();
  };
};

// Optional authentication middleware - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = await verifyToken(token, process.env.JWT_SECRET);
      const users = await googleSheetsService.getAllRecords('Users');
      const user = users.find((u) => u.id === decoded.id);

      if (
        user &&
        (user.isActive === true || user.isActive === 'true') &&
        user.isLocked !== true &&
        user.isLocked !== 'true'
      ) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Rate limiting middleware for authentication endpoints
const authRateLimit = (req, res, next) => {
  const key = `auth_${req.ip}`;
  const limit = 50; // 50 attempts
  const windowMs = 15 * 60 * 1000; // 15 minutes

  // Simple in-memory rate limiting (in production, use Redis)
  if (!global.authAttempts) {
    global.authAttempts = new Map();
  }

  const now = Date.now();
  const attempts = global.authAttempts.get(key) || {
    count: 0,
    resetTime: now + windowMs,
  };

  if (now > attempts.resetTime) {
    attempts.count = 0;
    attempts.resetTime = now + windowMs;
  }

  if (attempts.count >= limit) {
    return res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please try again later.',
      retryAfter: Math.ceil((attempts.resetTime - now) / 1000),
    });
  }

  attempts.count++;
  global.authAttempts.set(key, attempts);

  next();
};

// CSRF protection middleware
const csrfProtection = (req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;
  const sessionToken = req.session?.csrfToken;

  if (!token || !sessionToken || token !== sessionToken) {
    return res.status(403).json({
      success: false,
      message: 'CSRF token mismatch.',
    });
  }

  next();
};

// Security headers middleware
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Strict Transport Security
  if (req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Content Security Policy
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "connect-src 'self';"
  );

  next();
};

// Request logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id || 'anonymous',
    };

    console.log(`[${new Date().toISOString()}] ${JSON.stringify(logData)}`);
  });

  next();
};

module.exports = {
  authenticate,
  authorize,
  requirePermission,
  requireAnyPermission,
  requireAllPermissions,
  optionalAuth,
  authRateLimit,
  csrfProtection,
  securityHeaders,
  requestLogger,
};
