const jwt = require('jsonwebtoken');
const { catchAsync } = require('../utils/catchAsync');

const register = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Registration moved to Google Sheets auth system',
  });
};

const login = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Login moved to Google Sheets auth system',
  });
};

const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
};

const getMe = (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        fullName: req.user.fullName,
        role: req.user.role,
        permissions: req.user.permissions,
        isActive: req.user.isActive,
        isEmailVerified: req.user.isEmailVerified,
      },
    },
  });
};

const updateMe = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'User update moved to Google Sheets auth system',
  });
};

const updateDetails = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'User update moved to Google Sheets auth system',
  });
};

const updatePassword = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Password update moved to Google Sheets auth system',
  });
};

const forgotPassword = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Password reset moved to Google Sheets auth system',
  });
};

const resetPassword = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Password reset moved to Google Sheets auth system',
  });
};

const verifyEmail = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Email verification moved to Google Sheets auth system',
  });
};

const resendVerification = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Email verification moved to Google Sheets auth system',
  });
};

const refreshToken = (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Token refresh moved to Google Sheets auth system',
  });
};

const getPermissions = (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
  }

  res.status(200).json({
    success: true,
    data: {
      permissions: req.user.permissions || [],
      role: req.user.role,
    },
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateDetails,
  updatePassword,
  forgotPassword,
  resetPassword,
  updateMe,
  verifyEmail,
  resendVerification,
  refreshToken,
  getPermissions,
};
