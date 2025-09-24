const express = require('express');
const { authenticate, requirePermission } = require('../middleware/googleSheetsAuth');
const { catchAsync } = require('../utils/catchAsync');
const googleSheetsService = require('../services/googleSheetsService');

const router = express.Router();

// GET /api/locations - Get all locations
router.get(
  '/',
  authenticate,
  requirePermission('locations:view'),
  catchAsync(async (req, res) => {
    try {
      const locations = await googleSheetsService.getAllRecords('Locations');

      if (!locations || locations.length === 0) {
        console.log('📭 Sheet Locations trống - trả về mảng rỗng');
        return res.json([]);
      }

      console.log(
        '✅ Successfully fetched locations from Google Sheets:',
        locations.length,
        'locations'
      );

      res.json(locations);
    } catch (error) {
      console.error('❌ GET /api/locations error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch locations',
      });
    }
  })
);

// POST /api/locations - Create new location
router.post(
  '/',
  authenticate,
  requirePermission('locations:create'),
  catchAsync(async (req, res) => {
    try {
      const newLocation = await googleSheetsService.addRecord('Locations', req.body);

      console.log('✅ Successfully created location:', newLocation.id);

      res.status(201).json({
        success: true,
        data: newLocation,
      });
    } catch (error) {
      console.error('❌ POST /api/locations error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create location',
      });
    }
  })
);

// PUT /api/locations/:id - Update location
router.put(
  '/:id',
  authenticate,
  requirePermission('locations:update'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const updatedLocation = await googleSheetsService.updateRecord('Locations', { id }, req.body);

      if (!updatedLocation) {
        return res.status(404).json({
          success: false,
          error: 'Location not found',
        });
      }

      console.log('✅ Successfully updated location:', id);

      res.json({
        success: true,
        data: updatedLocation,
      });
    } catch (error) {
      console.error('❌ PUT /api/locations/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update location',
      });
    }
  })
);

// DELETE /api/locations/:id - Delete location
router.delete(
  '/:id',
  authenticate,
  requirePermission('locations:delete'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await googleSheetsService.deleteRecord('Locations', { id });

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Location not found',
        });
      }

      console.log('✅ Successfully deleted location:', id);

      res.json({
        success: true,
        message: 'Location deleted successfully',
      });
    } catch (error) {
      console.error('❌ DELETE /api/locations/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete location',
      });
    }
  })
);

module.exports = router;
