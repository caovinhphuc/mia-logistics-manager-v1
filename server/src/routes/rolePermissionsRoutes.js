const express = require('express');
const googleSheetsService = require('../services/googleSheetsService');
const { catchAsync } = require('../utils/catchAsync');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// GET /api/role-permissions - Get all role permissions
router.get(
  '/',
  catchAsync(async (req, res) => {
    const rolePermissions = await googleSheetsService.getAllRecords('RolePermissions');
    res.json(rolePermissions);
  })
);

// GET /api/role-permissions/role/:roleId - Get permissions for a specific role
router.get(
  '/role/:roleId',
  catchAsync(async (req, res) => {
    const { roleId } = req.params;
    const rolePermissions = await googleSheetsService.getAllRecords('RolePermissions');
    const permissions = rolePermissions.filter((rp) => rp.roleId === roleId);

    res.json(permissions);
  })
);

// GET /api/role-permissions/:id - Get role permission by ID
router.get(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const rolePermissions = await googleSheetsService.getAllRecords('RolePermissions');
    const rolePermission = rolePermissions.find((rp) => rp.id === id);

    if (!rolePermission) {
      return res.status(404).json({ success: false, message: 'Role permission not found' });
    }

    res.json(rolePermission);
  })
);

// POST /api/role-permissions - Create new role permission
router.post(
  '/',
  catchAsync(async (req, res) => {
    const rolePermissionData = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newRolePermission = await googleSheetsService.addRecord(
      'RolePermissions',
      rolePermissionData
    );
    res.status(201).json(newRolePermission);
  })
);

// PUT /api/role-permissions/:id - Update role permission
router.put(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    const updatedRolePermission = await googleSheetsService.updateRecord(
      'RolePermissions',
      id,
      'id',
      updateData
    );
    res.json(updatedRolePermission);
  })
);

// DELETE /api/role-permissions/:id - Delete role permission
router.delete(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    await googleSheetsService.deleteRecord('RolePermissions', id, 'id');
    res.json({ success: true, message: 'Role permission deleted successfully' });
  })
);

module.exports = router;
