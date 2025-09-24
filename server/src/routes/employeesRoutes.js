const express = require('express');
const { authenticate, requirePermission } = require('../middleware/googleSheetsAuth');
const { catchAsync } = require('../utils/catchAsync');
const googleSheetsService = require('../services/googleSheetsService');

const router = express.Router();

// GET /api/employees - Get all employees
router.get(
  '/',
  authenticate,
  requirePermission('employees:view'),
  catchAsync(async (req, res) => {
    try {
      const employees = await googleSheetsService.getAllRecords('Employees');

      if (!employees || employees.length === 0) {
        console.log('📭 Sheet Employees trống - trả về mảng rỗng');
        return res.json([]);
      }

      console.log(
        '✅ Successfully fetched employees from Google Sheets:',
        employees.length,
        'employees'
      );

      res.json(employees);
    } catch (error) {
      console.error('❌ GET /api/employees error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch employees',
      });
    }
  })
);

// POST /api/employees - Create new employee
router.post(
  '/',
  authenticate,
  requirePermission('employees:create'),
  catchAsync(async (req, res) => {
    try {
      const newEmployee = await googleSheetsService.addRecord('Employees', req.body);

      console.log('✅ Successfully created employee:', newEmployee.id);

      res.status(201).json({
        success: true,
        data: newEmployee,
      });
    } catch (error) {
      console.error('❌ POST /api/employees error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create employee',
      });
    }
  })
);

// PUT /api/employees/:id - Update employee
router.put(
  '/:id',
  authenticate,
  requirePermission('employees:update'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const updatedEmployee = await googleSheetsService.updateRecord('Employees', { id }, req.body);

      if (!updatedEmployee) {
        return res.status(404).json({
          success: false,
          error: 'Employee not found',
        });
      }

      console.log('✅ Successfully updated employee:', id);

      res.json({
        success: true,
        data: updatedEmployee,
      });
    } catch (error) {
      console.error('❌ PUT /api/employees/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update employee',
      });
    }
  })
);

// DELETE /api/employees/:id - Delete employee
router.delete(
  '/:id',
  authenticate,
  requirePermission('employees:delete'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await googleSheetsService.deleteRecord('Employees', { id });

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Employee not found',
        });
      }

      console.log('✅ Successfully deleted employee:', id);

      res.json({
        success: true,
        message: 'Employee deleted successfully',
      });
    } catch (error) {
      console.error('❌ DELETE /api/employees/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete employee',
      });
    }
  })
);

module.exports = router;
