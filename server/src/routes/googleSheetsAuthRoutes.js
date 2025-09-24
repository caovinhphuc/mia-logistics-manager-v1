// server/src/routes/googleSheetsAuthRoutes.js
const express = require('express');
const googleSheetsService = require('../services/googleSheetsService');
const { catchAsync } = require('../utils/catchAsync');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const router = express.Router();

// Simple hash function for demo (use bcrypt in production)
function simpleHash(password) {
  return Buffer.from(password + 'salt').toString('base64');
}

// Convert Google Sheets user to app user format
function convertToAppUser(sheetsUser) {
  const [firstName, ...lastNameParts] = sheetsUser.fullName.split(' ');
  const lastName = lastNameParts.join(' ') || '';

  // Map roleId to role (support both string and number keys)
  const roleMap = {
    1: 'admin',
    2: 'manager',
    3: 'driver',
    4: 'customer',
    5: 'guest',
    admin: 'admin',
    manager: 'manager',
    driver: 'driver',
    customer: 'customer',
    guest: 'guest',
  };

  // Map roleId to permissions (support both string and number keys)
  const permissionsMap = {
    1: [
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
    ],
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
      // Guest permissions
    ],
    // String keys for direct role mapping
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
      { resource: 'roles', action: 'view' },
      { resource: 'roles', action: 'create' },
      { resource: 'roles', action: 'update' },
      { resource: 'roles', action: 'delete' },
      { resource: 'rolePermissions', action: 'view' },
      { resource: 'rolePermissions', action: 'create' },
      { resource: 'rolePermissions', action: 'update' },
      { resource: 'rolePermissions', action: 'delete' },
    ],
    manager: [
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
      { resource: 'roles', action: 'view' },
      { resource: 'rolePermissions', action: 'view' },
    ],
    driver: [
      // Driver permissions
      { resource: 'orders', action: 'view' },
      { resource: 'orders', action: 'update' },
      { resource: 'transportRequests', action: 'view' },
      { resource: 'locations', action: 'view' },
      { resource: 'transfers', action: 'view' },
    ],
    customer: [
      // Customer permissions
      { resource: 'orders', action: 'view' },
      { resource: 'transportRequests', action: 'view' },
    ],
    guest: [
      // Guest permissions
    ],
  };

  return {
    id: sheetsUser.id,
    email: sheetsUser.email,
    firstName,
    lastName,
    role: roleMap[sheetsUser.roleId] || 'guest',
    permissions: permissionsMap[sheetsUser.roleId] || [],
    isActive: sheetsUser.status === 'active',
    isEmailVerified: true,
    createdAt: sheetsUser.createdAt,
    updatedAt: sheetsUser.updatedAt,
  };
}

// Login endpoint
router.post(
  '/login',
  catchAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email và password là bắt buộc',
      });
    }

    try {
      // Get all users from Google Sheets
      const users = await googleSheetsService.getAllRecords('Users');
      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email hoặc password không đúng',
        });
      }

      // Verify password using bcrypt
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Email hoặc password không đúng',
        });
      }

      // Check if user is active
      if (user.status !== 'active') {
        return res.status(401).json({
          success: false,
          message: 'Tài khoản đã bị vô hiệu hóa',
        });
      }

      // Convert to app user format
      const appUser = convertToAppUser(user);

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: appUser.id,
          email: appUser.email,
          role: appUser.role,
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      // Generate refresh token
      const refreshToken = jwt.sign(
        { userId: appUser.id },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
      );

      res.json({
        success: true,
        token,
        refreshToken,
        data: {
          user: appUser,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi đăng nhập',
      });
    }
  })
);

// Register endpoint
router.post(
  '/register',
  catchAsync(async (req, res) => {
    const { email, password, firstName, lastName, role = 'customer' } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, firstName và lastName là bắt buộc',
      });
    }

    try {
      // Check if user already exists
      const users = await googleSheetsService.getAllRecords('Users');
      const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email đã được sử dụng',
        });
      }

      // Map role to roleId
      const roleMap = {
        admin: '1',
        manager: '2',
        driver: '3',
        customer: '4',
        guest: '5',
      };

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        email: email.toLowerCase(),
        passwordHash: simpleHash(password),
        fullName: `${firstName} ${lastName}`.trim(),
        roleId: roleMap[role] || '4',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Add to Google Sheets
      const createdUser = await googleSheetsService.addRecord('Users', newUser);
      const appUser = convertToAppUser(createdUser);

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: appUser.id,
          email: appUser.email,
          role: appUser.role,
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      const refreshToken = jwt.sign(
        { userId: appUser.id },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
      );

      res.status(201).json({
        success: true,
        token,
        refreshToken,
        data: {
          user: appUser,
        },
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi server khi đăng ký',
      });
    }
  })
);

// Get current user
router.get(
  '/me',
  catchAsync(async (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token không được cung cấp',
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');

      // Get user from Google Sheets
      const users = await googleSheetsService.getAllRecords('Users');
      const user = users.find((u) => u.id === decoded.userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại',
        });
      }

      const appUser = convertToAppUser(user);

      res.json({
        success: true,
        data: {
          user: appUser,
        },
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(401).json({
        success: false,
        message: 'Token không hợp lệ',
      });
    }
  })
);

// Refresh token
router.post(
  '/refresh',
  catchAsync(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token không được cung cấp',
      });
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'fallback-secret');

      // Get user from Google Sheets
      const users = await googleSheetsService.getAllRecords('Users');
      const user = users.find((u) => u.id === decoded.userId);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Người dùng không tồn tại',
        });
      }

      const appUser = convertToAppUser(user);

      // Generate new tokens
      const newToken = jwt.sign(
        {
          userId: appUser.id,
          email: appUser.email,
          role: appUser.role,
        },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      const newRefreshToken = jwt.sign(
        { userId: appUser.id },
        process.env.JWT_SECRET || 'fallback-secret',
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
      );

      res.json({
        success: true,
        token: newToken,
        refreshToken: newRefreshToken,
        data: {
          user: appUser,
        },
      });
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(401).json({
        success: false,
        message: 'Refresh token không hợp lệ',
      });
    }
  })
);

module.exports = router;
