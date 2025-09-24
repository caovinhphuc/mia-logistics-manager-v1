const express = require('express');
const googleSheetsService = require('../services/googleSheetsService');
const { catchAsync } = require('../utils/catchAsync');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// GET /api/roles - Get all roles
router.get(
  '/',
  catchAsync(async (req, res) => {
    const roles = await googleSheetsService.getAllRecords('Roles');
    res.json(roles);
  })
);

// GET /api/roles/:id - Get role by ID
router.get(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const roles = await googleSheetsService.getAllRecords('Roles');
    const role = roles.find((r) => r.id === id);

    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    res.json(role);
  })
);

// POST /api/roles - Create new role
router.post(
  '/',
  catchAsync(async (req, res) => {
    const roleData = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newRole = await googleSheetsService.addRecord('Roles', roleData);
    res.status(201).json(newRole);
  })
);

// PUT /api/roles/:id - Update role
router.put(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    const updatedRole = await googleSheetsService.updateRecord('Roles', id, 'id', updateData);
    res.json(updatedRole);
  })
);

// DELETE /api/roles/:id - Delete role
router.delete(
  '/:id',
  catchAsync(async (req, res) => {
    const { id } = req.params;
    await googleSheetsService.deleteRecord('Roles', id, 'id');
    res.json({ success: true, message: 'Role deleted successfully' });
  })
);

module.exports = router;
