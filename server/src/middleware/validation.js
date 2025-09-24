const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/appError');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return next(new AppError(errorMessages.join(', '), 400));
  }
  next();
};

// Register validation
const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('phone')
    .optional()
    .isMobilePhone('vi-VN')
    .withMessage('Please provide a valid Vietnamese phone number'),
  
  body('role')
    .optional()
    .isIn(['admin', 'manager', 'driver', 'customer', 'guest'])
    .withMessage('Invalid role'),
  
  handleValidationErrors
];

// Login validation
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Update me validation
const validateUpdateMe = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('phone')
    .optional()
    .isMobilePhone('vi-VN')
    .withMessage('Please provide a valid Vietnamese phone number'),
  
  body('company')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  
  body('position')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Position cannot exceed 100 characters'),
  
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Street address cannot exceed 200 characters'),
  
  body('address.city')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('City cannot exceed 100 characters'),
  
  body('address.state')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('State cannot exceed 100 characters'),
  
  body('address.zipCode')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Zip code cannot exceed 20 characters'),
  
  body('address.country')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Country cannot exceed 100 characters'),
  
  body('preferences.language')
    .optional()
    .isIn(['vi', 'en'])
    .withMessage('Language must be either vi or en'),
  
  body('preferences.timezone')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Timezone cannot exceed 50 characters'),
  
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Theme must be light, dark, or auto'),
  
  body('preferences.notifications.email')
    .optional()
    .isBoolean()
    .withMessage('Email notification preference must be boolean'),
  
  body('preferences.notifications.push')
    .optional()
    .isBoolean()
    .withMessage('Push notification preference must be boolean'),
  
  body('preferences.notifications.sms')
    .optional()
    .isBoolean()
    .withMessage('SMS notification preference must be boolean'),
  
  handleValidationErrors
];

// Update password validation
const validateUpdatePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Forgot password validation
const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  handleValidationErrors
];

// Reset password validation
const validateResetPassword = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),
  
  handleValidationErrors
];

// User management validation
const validateCreateUser = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('role')
    .isIn(['admin', 'manager', 'driver', 'customer', 'guest'])
    .withMessage('Invalid role'),
  
  body('permissions')
    .optional()
    .isArray()
    .withMessage('Permissions must be an array'),
  
  body('permissions.*')
    .optional()
    .isIn([
      'read:users', 'write:users', 'delete:users',
      'read:orders', 'write:orders', 'delete:orders',
      'read:vehicles', 'write:vehicles', 'delete:vehicles',
      'read:routes', 'write:routes', 'delete:routes',
      'read:analytics', 'write:analytics',
      'read:settings', 'write:settings'
    ])
    .withMessage('Invalid permission'),
  
  handleValidationErrors
];

const validateUpdateUser = [
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('role')
    .optional()
    .isIn(['admin', 'manager', 'driver', 'customer', 'guest'])
    .withMessage('Invalid role'),
  
  body('permissions')
    .optional()
    .isArray()
    .withMessage('Permissions must be an array'),
  
  body('permissions.*')
    .optional()
    .isIn([
      'read:users', 'write:users', 'delete:users',
      'read:orders', 'write:orders', 'delete:orders',
      'read:vehicles', 'write:vehicles', 'delete:vehicles',
      'read:routes', 'write:routes', 'delete:routes',
      'read:analytics', 'write:analytics',
      'read:settings', 'write:settings'
    ])
    .withMessage('Invalid permission'),
  
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean'),
  
  handleValidationErrors
];

// Order validation
const validateCreateOrder = [
  body('customerId')
    .isMongoId()
    .withMessage('Valid customer ID is required'),
  
  body('pickupAddress')
    .isObject()
    .withMessage('Pickup address is required'),
  
  body('deliveryAddress')
    .isObject()
    .withMessage('Delivery address is required'),
  
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one item is required'),
  
  body('items.*.name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Item name is required and cannot exceed 100 characters'),
  
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Item quantity must be a positive integer'),
  
  body('items.*.weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Item weight must be a positive number'),
  
  body('items.*.value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Item value must be a positive number'),
  
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent'),
  
  body('scheduledPickup')
    .optional()
    .isISO8601()
    .withMessage('Scheduled pickup must be a valid date'),
  
  body('scheduledDelivery')
    .optional()
    .isISO8601()
    .withMessage('Scheduled delivery must be a valid date'),
  
  handleValidationErrors
];

const validateUpdateOrder = [
  body('status')
    .optional()
    .isIn(['pending', 'confirmed', 'picked_up', 'in_transit', 'delivered', 'cancelled'])
    .withMessage('Invalid order status'),
  
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent'),
  
  body('scheduledPickup')
    .optional()
    .isISO8601()
    .withMessage('Scheduled pickup must be a valid date'),
  
  body('scheduledDelivery')
    .optional()
    .isISO8601()
    .withMessage('Scheduled delivery must be a valid date'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  
  handleValidationErrors
];

// Vehicle validation
const validateCreateVehicle = [
  body('licensePlate')
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('License plate is required and cannot exceed 20 characters'),
  
  body('type')
    .isIn(['truck', 'van', 'motorcycle', 'bicycle'])
    .withMessage('Vehicle type must be truck, van, motorcycle, or bicycle'),
  
  body('capacity')
    .isFloat({ min: 0 })
    .withMessage('Capacity must be a positive number'),
  
  body('driverId')
    .optional()
    .isMongoId()
    .withMessage('Valid driver ID is required'),
  
  body('status')
    .optional()
    .isIn(['available', 'in_use', 'maintenance', 'retired'])
    .withMessage('Invalid vehicle status'),
  
  handleValidationErrors
];

const validateUpdateVehicle = [
  body('licensePlate')
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('License plate cannot exceed 20 characters'),
  
  body('type')
    .optional()
    .isIn(['truck', 'van', 'motorcycle', 'bicycle'])
    .withMessage('Vehicle type must be truck, van, motorcycle, or bicycle'),
  
  body('capacity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Capacity must be a positive number'),
  
  body('driverId')
    .optional()
    .isMongoId()
    .withMessage('Valid driver ID is required'),
  
  body('status')
    .optional()
    .isIn(['available', 'in_use', 'maintenance', 'retired'])
    .withMessage('Invalid vehicle status'),
  
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateUpdateMe,
  validateUpdatePassword,
  validateForgotPassword,
  validateResetPassword,
  validateCreateUser,
  validateUpdateUser,
  validateCreateOrder,
  validateUpdateOrder,
  validateCreateVehicle,
  validateUpdateVehicle,
  handleValidationErrors
};
