/**
 * Google Sheets Authentication Middleware
 * Replacement for broken MongoDB-based auth middleware
 */

const jwt = require('jsonwebtoken');
const googleSheetsService = require('../services/googleSheetsService');

/**
 * Convert Google Sheets user to app user format with permissions
 */
function convertToAppUser(sheetsUser) {
  const [firstName, ...lastNameParts] = (sheetsUser.fullName || '').split(' ');
  const lastName = lastNameParts.join(' ') || '';

  // Map roleId to role
  const roleMap = {
    admin: 'admin',
    1: 'admin',
    2: 'manager',
    3: 'driver',
    4: 'customer',
    5: 'guest',
  };

  // Map roleId to permissions
  const permissionsMap = {
    admin: [
      // Admin permissions - full access
      { resource: 'users', action: 'view' },
      { resource: 'users', action: 'create' },
      { resource: 'users', action: 'update' },
      { resource: 'users', action: 'delete' },
      { resource: 'orders', action: 'view' },
      { resource: 'orders', action: 'create' },
      { resource: 'orders', action: 'update' },
      { resource: 'orders', action: 'delete' },
      { resource: 'carriers', action: 'view' },
      { resource: 'carriers', action: 'create' },
      { resource: 'carriers', action: 'update' },
      { resource: 'carriers', action: 'delete' },
      { resource: 'transportRequests', action: 'view' },
      { resource: 'transportRequests', action: 'create' },
      { resource: 'transportRequests', action: 'update' },
      { resource: 'transportRequests', action: 'delete' },
      { resource: 'locations', action: 'view' },
      { resource: 'locations', action: 'create' },
      { resource: 'locations', action: 'update' },
      { resource: 'locations', action: 'delete' },
      { resource: 'transfers', action: 'view' },
      { resource: 'transfers', action: 'create' },
      { resource: 'transfers', action: 'update' },
      { resource: 'transfers', action: 'delete' },
      { resource: 'settings', action: 'view' },
      { resource: 'settings', action: 'update' },
      { resource: 'inbound-international', action: 'view' },
      { resource: 'inbound-international', action: 'create' },
      { resource: 'inbound-international', action: 'update' },
      { resource: 'inbound-international', action: 'delete' },
      { resource: 'inbound-domestic', action: 'view' },
      { resource: 'inbound-domestic', action: 'create' },
      { resource: 'inbound-domestic', action: 'update' },
      { resource: 'inbound-domestic', action: 'delete' },
      { resource: 'inbound-schedule', action: 'view' },
      { resource: 'inbound-schedule', action: 'create' },
      { resource: 'inbound-schedule', action: 'update' },
      { resource: 'inbound-schedule', action: 'delete' },
      { resource: 'employees', action: 'view' },
      { resource: 'employees', action: 'create' },
      { resource: 'employees', action: 'update' },
      { resource: 'employees', action: 'delete' },
    ],
    1: [], // Admin permissions will be loaded from sheets
    2: [
      // Manager permissions
      { resource: 'users', action: 'view' },
      { resource: 'orders', action: 'view' },
      { resource: 'orders', action: 'create' },
      { resource: 'orders', action: 'update' },
      { resource: 'carriers', action: 'view' },
      { resource: 'carriers', action: 'create' },
      { resource: 'carriers', action: 'update' },
      { resource: 'transportRequests', action: 'view' },
      { resource: 'transportRequests', action: 'create' },
      { resource: 'transportRequests', action: 'update' },
      { resource: 'locations', action: 'view' },
      { resource: 'locations', action: 'create' },
      { resource: 'locations', action: 'update' },
      { resource: 'transfers', action: 'view' },
      { resource: 'transfers', action: 'create' },
      { resource: 'transfers', action: 'update' },
      { resource: 'settings', action: 'view' },
      { resource: 'inbound-international', action: 'view' },
      { resource: 'inbound-international', action: 'create' },
      { resource: 'inbound-international', action: 'update' },
      { resource: 'inbound-domestic', action: 'view' },
      { resource: 'inbound-domestic', action: 'create' },
      { resource: 'inbound-domestic', action: 'update' },
      { resource: 'inbound-schedule', action: 'view' },
      { resource: 'inbound-schedule', action: 'create' },
      { resource: 'inbound-schedule', action: 'update' },
    ],
    3: [
      // Driver permissions
      { resource: 'orders', action: 'view' },
      { resource: 'orders', action: 'update' },
      { resource: 'transportRequests', action: 'view' },
      { resource: 'locations', action: 'view' },
      { resource: 'transfers', action: 'view' },
    ],
    4: [
      // Customer permissions
      { resource: 'orders', action: 'view' },
      { resource: 'transportRequests', action: 'view' },
    ],
    5: [
      // Guest permissions - minimal
    ],
  };

  const role = roleMap[sheetsUser.roleId] || 'guest';
  let permissions = permissionsMap[sheetsUser.roleId] || [];

  // Special handling for admin role - use fallback permissions if sheets doesn't have role perms
  if (role === 'admin' && permissions.length === 0) {
    permissions = permissionsMap['admin'];
  }

  const user = {
    id: sheetsUser.id,
    email: sheetsUser.email,
    firstName,
    lastName,
    fullName: sheetsUser.fullName,
    role,
    roleId: sheetsUser.roleId,
    permissions,
    isActive: sheetsUser.status === 'active',
    isEmailVerified: true,
    createdAt: sheetsUser.createdAt,
    updatedAt: sheetsUser.updatedAt,
  };

  // Add permission helper methods
  user.hasPermission = function (permission) {
    if (this.role === 'admin') return true; // Admin has all permissions

    const [resource, action] = permission.split(':');
    return this.permissions.some((p) => p.resource === resource && p.action === action);
  };

  user.hasAnyPermission = function (permissions) {
    return permissions.some((permission) => this.hasPermission(permission));
  };

  user.hasAllPermissions = function (permissions) {
    return permissions.every((permission) => this.hasPermission(permission));
  };

  return user;
}

/**
 * Authentication middleware for Google Sheets
 */
const authenticate = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    console.log(
      '🔍 Auth Debug - Headers:',
      req.headers.authorization ? 'Bearer token found' : 'No authorization header'
    );
    console.log(
      '🔍 Auth Debug - Token extracted:',
      token ? `${token.substring(0, 20)}...` : 'No token'
    );

    // Check if token exists
    if (!token) {
      console.log('❌ Auth Debug - No token provided');
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // Verify token
    console.log('🔍 Auth Debug - JWT_SECRET exists:', !!process.env.JWT_SECRET);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    console.log('🔍 Auth Debug - Token decoded successfully:', decoded);

    // Get user from Google Sheets
    try {
      console.log('🔍 Auth Debug - Looking for user with ID:', decoded.userId);
      const users = await googleSheetsService.getAllRecords('Users');
      console.log('🔍 Auth Debug - Found users count:', users.length);
      const sheetsUser = users.find((u) => u.id === decoded.userId);
      console.log('🔍 Auth Debug - Found user:', sheetsUser ? 'YES' : 'NO');

      if (!sheetsUser) {
        console.log('❌ Auth Debug - User not found in sheets');
        return res.status(401).json({
          success: false,
          message: 'Token is valid but user no longer exists.',
        });
      }

      // Check if user is active
      if (sheetsUser.status !== 'active') {
        console.log('❌ Auth Debug - User not active:', sheetsUser.status);
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated.',
        });
      }

      console.log('✅ Auth Debug - User authenticated successfully:', sheetsUser.email);

      // Convert to app user format with permissions
      const user = convertToAppUser(sheetsUser);

      // For admin users, try to load permissions from Google Sheets
      if (user.role === 'admin' && user.roleId === 'admin') {
        try {
          const rolePermissions = await googleSheetsService.getAllRecords('RolePermissions');
          const adminPerms = rolePermissions.filter((p) => p.roleId === 'admin');
          if (adminPerms.length > 0) {
            user.permissions = adminPerms.map((p) => ({
              resource: p.resource,
              action: p.action,
            }));
          }
        } catch (permError) {
          console.warn('Failed to load admin permissions from sheets:', permError.message);
          // Keep fallback permissions
        }
      }

      // Grant access to protected route
      req.user = user;
      next();
    } catch (sheetsError) {
      console.error('❌ Auth Debug - Failed to get user from Google Sheets:', sheetsError.message);
      return res.status(500).json({
        success: false,
        message: 'Server error during user verification.',
      });
    }
  } catch (error) {
    console.error('❌ Auth Debug - JWT Error:', error.name, error.message);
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

    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.',
    });
  }
};

/**
 * Authorization middleware - check if user has required role
 */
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

/**
 * Permission middleware - check if user has required permission
 */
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

/**
 * Permission middleware - check if user has any of the required permissions
 */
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

/**
 * Permission middleware - check if user has all required permissions
 */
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

/**
 * Optional authentication middleware - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');

      try {
        const users = await googleSheetsService.getAllRecords('Users');
        const sheetsUser = users.find((u) => u.id === decoded.userId);

        if (sheetsUser && sheetsUser.status === 'active') {
          req.user = convertToAppUser(sheetsUser);
        }
      } catch (sheetsError) {
        // Continue without authentication
        console.warn('Optional auth sheets error:', sheetsError.message);
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Import other middleware from original auth.js
const { authRateLimit, csrfProtection, securityHeaders, requestLogger } = require('./auth');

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
  convertToAppUser,
};
