const express = require('express');
// const User = require('../models/User'); // Removed MongoDB dependency
const { authenticate, authorize } = require('../middleware/auth');
const { catchAsync } = require('../utils/catchAsync');

const router = express.Router();

// Apply authentication to all admin routes
router.use(authenticate);

// Get all users (Admin only)
router.get(
  '/users',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const users = await User.find().select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users,
      },
    });
  })
);

// Get user by ID
router.get(
  '/users/:id',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  })
);

// Get database stats
router.get(
  '/stats',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const verifiedUsers = await User.countDocuments({ isEmailVerified: true });

    // Get users by role
    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        verifiedUsers,
        usersByRole,
      },
    });
  })
);

// Get recent users
router.get(
  '/users/recent/:limit?',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const limit = parseInt(req.params.limit) || 10;

    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: recentUsers.length,
      data: {
        users: recentUsers,
      },
    });
  })
);

// Create new user
router.post(
  '/users',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const { email, password, firstName, lastName, phone, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: role || 'customer',
    });

    // Remove password from output
    user.password = undefined;

    res.status(201).json({
      success: true,
      data: {
        user,
      },
    });
  })
);

// Update user
router.patch(
  '/users/:id',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const { firstName, lastName, phone, role, isActive } = req.body;

    // Filter out fields that are not allowed to be updated
    const filteredBody = {};
    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'role',
      'isActive',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        filteredBody[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.params.id, filteredBody, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  })
);

// Delete user
router.delete(
  '/users/:id',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  })
);

// Toggle user status
router.patch(
  '/users/:id/toggle-status',
  authorize('admin'),
  catchAsync(async (req, res) => {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      {
        new: true,
        runValidators: true,
      }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  })
);

module.exports = router;
