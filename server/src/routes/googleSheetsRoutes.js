// server/src/routes/googleSheetsRoutes.js
const express = require('express');
const googleSheetsService = require('../services/googleSheetsService');
const { catchAsync } = require('../utils/catchAsync');

const router = express.Router();

// Get spreadsheet info
router.get(
  '/info',
  catchAsync(async (req, res) => {
    const info = await googleSheetsService.getSheetInfo();
    res.json({
      success: true,
      data: info,
    });
  })
);

// Get all records from a sheet
router.get(
  '/:sheetName',
  catchAsync(async (req, res) => {
    const { sheetName } = req.params;
    const { limit } = req.query;

    let records = await googleSheetsService.getAllRecords(sheetName);

    if (limit) {
      records = records.slice(0, parseInt(limit));
    }

    res.json({
      success: true,
      data: records,
      count: records.length,
    });
  })
);

// Add new record to a sheet
router.post(
  '/:sheetName',
  catchAsync(async (req, res) => {
    const { sheetName } = req.params;
    const data = req.body;

    const newRecord = await googleSheetsService.addRecord(sheetName, data);

    res.status(201).json({
      success: true,
      data: newRecord,
    });
  })
);

// Update record in a sheet
router.put(
  '/:sheetName/:rowIndex',
  catchAsync(async (req, res) => {
    const { sheetName, rowIndex } = req.params;
    const data = req.body;

    const updatedRecord = await googleSheetsService.updateRecord(
      sheetName,
      parseInt(rowIndex),
      data
    );

    res.json({
      success: true,
      data: updatedRecord,
    });
  })
);

// Delete record from a sheet
router.delete(
  '/:sheetName/:rowIndex',
  catchAsync(async (req, res) => {
    const { sheetName, rowIndex } = req.params;

    await googleSheetsService.deleteRecord(sheetName, parseInt(rowIndex));

    res.json({
      success: true,
      message: 'Record deleted successfully',
    });
  })
);

module.exports = router;
