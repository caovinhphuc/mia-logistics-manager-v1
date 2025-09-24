const express = require('express');
const { authenticate, requirePermission } = require('../middleware/googleSheetsAuth');
const { catchAsync } = require('../utils/catchAsync');
const googleSheetsService = require('../services/googleSheetsService');

const router = express.Router();

// GET /api/carriers - Get all carriers
router.get(
  '/',
  authenticate,
  requirePermission('carriers:view'),
  catchAsync(async (req, res) => {
    try {
      const carriers = await googleSheetsService.getAllRecords('Carriers');

      if (!carriers || carriers.length === 0) {
        console.log('📭 Sheet Carriers trống - trả về mảng rỗng');
        return res.json([]);
      }

      console.log(
        '✅ Successfully fetched carriers from Google Sheets:',
        carriers.length,
        'carriers'
      );

      res.json(carriers);
    } catch (error) {
      console.error('❌ GET /api/carriers error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch carriers',
      });
    }
  })
);

// POST /api/carriers - Create new carrier
router.post(
  '/',
  authenticate,
  requirePermission('carriers:create'),
  catchAsync(async (req, res) => {
    try {
      const newCarrier = await googleSheetsService.addRecord('Carriers', req.body);

      console.log('✅ Successfully created carrier:', newCarrier.id);

      res.status(201).json({
        success: true,
        data: newCarrier,
      });
    } catch (error) {
      console.error('❌ POST /api/carriers error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create carrier',
      });
    }
  })
);

// PUT /api/carriers/:id - Update carrier
router.put(
  '/:id',
  authenticate,
  requirePermission('carriers:update'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const updatedCarrier = await googleSheetsService.updateRecord('Carriers', { id }, req.body);

      if (!updatedCarrier) {
        return res.status(404).json({
          success: false,
          error: 'Carrier not found',
        });
      }

      console.log('✅ Successfully updated carrier:', id);

      res.json({
        success: true,
        data: updatedCarrier,
      });
    } catch (error) {
      console.error('❌ PUT /api/carriers/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update carrier',
      });
    }
  })
);

// DELETE /api/carriers/:id - Delete carrier
router.delete(
  '/:id',
  authenticate,
  requirePermission('carriers:delete'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await googleSheetsService.deleteRecord('Carriers', { id });

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Carrier not found',
        });
      }

      console.log('✅ Successfully deleted carrier:', id);

      res.json({
        success: true,
        message: 'Carrier deleted successfully',
      });
    } catch (error) {
      console.error('❌ DELETE /api/carriers/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete carrier',
      });
    }
  })
);

module.exports = router;
