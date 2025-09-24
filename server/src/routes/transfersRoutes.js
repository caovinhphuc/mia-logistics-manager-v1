const express = require('express');
const { authenticate, requirePermission } = require('../middleware/googleSheetsAuth');
const { catchAsync } = require('../utils/catchAsync');
const googleSheetsService = require('../services/googleSheetsService');

const router = express.Router();

// Headers for Transfers sheet
const TRANSFERS_HEADERS = [
  'transfer_id',
  'orderCode',
  'hasVali',
  'date',
  'source',
  'dest',
  'quantity',
  'state',
  'transportStatus',
  'note',
  'pkgS',
  'pkgM',
  'pkgL',
  'pkgBagSmall',
  'pkgBagMedium',
  'pkgBagLarge',
  'pkgOther',
  'totalPackages',
  'volS',
  'volM',
  'volL',
  'volBagSmall',
  'volBagMedium',
  'volBagLarge',
  'volOther',
  'totalVolume',
  'dest_id',
  'source_id',
  'employee',
  'address',
  'ward',
  'district',
  'province',
];

// Utility functions
function normalizeTransferData(transfer) {
  return {
    ...transfer,
    // Convert string numbers to actual numbers
    volS: Number(transfer.volS) || 0,
    volM: Number(transfer.volM) || 0,
    volL: Number(transfer.volL) || 0,
    volBagSmall: Number(transfer.volBagSmall) || 0,
    volBagMedium: Number(transfer.volBagMedium) || 0,
    volBagLarge: Number(transfer.volBagLarge) || 0,
    volOther: Number(transfer.volOther) || 0,
    pkgS: Number(transfer.pkgS) || 0,
    pkgM: Number(transfer.pkgM) || 0,
    pkgL: Number(transfer.pkgL) || 0,
    pkgBagSmall: Number(transfer.pkgBagSmall) || 0,
    pkgBagMedium: Number(transfer.pkgBagMedium) || 0,
    pkgBagLarge: Number(transfer.pkgBagLarge) || 0,
    pkgOther: Number(transfer.pkgOther) || 0,
    quantity: Number(transfer.quantity) || 0,
    totalPackages: Number(transfer.totalPackages) || 0,
    totalVolume: Number(transfer.totalVolume) || 0,
    // Convert boolean strings to actual booleans
    hasVali: transfer.hasVali === 'Có vali' || transfer.hasVali === true,
  };
}

// GET /api/transfers - Get all transfers
router.get(
  '/',
  authenticate,
  requirePermission('transfers:view'),
  catchAsync(async (req, res) => {
    try {
      const { spreadsheetId } = req.query;

      // Use Google Sheets service to get transfers
      const transfers = await googleSheetsService.getAllRecords('Transfers', spreadsheetId);

      if (!transfers || transfers.length === 0) {
        console.log('📭 Sheet Transfers trống - trả về mảng rỗng');
        return res.json([]);
      }

      // Normalize data for frontend consistency
      const normalizedTransfers = transfers.map(normalizeTransferData);

      console.log(
        '✅ Successfully fetched transfers from Google Sheets:',
        normalizedTransfers.length,
        'transfers'
      );

      res.json(normalizedTransfers);
    } catch (error) {
      console.error('❌ GET /api/transfers error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch transfers',
      });
    }
  })
);

// POST /api/transfers/import - Import multiple transfers
router.post(
  '/import',
  authenticate,
  requirePermission('transfers:create'),
  catchAsync(async (req, res) => {
    try {
      const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (rows.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'rows is required',
        });
      }

      const { spreadsheetId } = req.query;

      // Get existing transfers to check for duplicates
      const existing = await googleSheetsService.getAllRecords('Transfers', spreadsheetId);
      const existingIds = new Set(existing.map((t) => t.transfer_id || t.id));

      let imported = 0;
      let duplicated = 0;
      let errors = 0;

      for (const row of rows) {
        try {
          const transferId = String(row.id || row.transfer_id || '').trim();

          if (!transferId) {
            errors++;
            continue;
          }

          if (existingIds.has(transferId)) {
            duplicated++;
            continue;
          }

          // Normalize transfer data
          const normalizedTransfer = {
            transfer_id: transferId,
            orderCode: row.orderCode || '',
            hasVali: row.hasVali || false,
            date: row.date || '',
            source: row.source || '',
            dest: row.dest || '',
            quantity: Number(row.quantity) || 0,
            state: row.state || '',
            transportStatus: row.transportStatus || 'Chờ báo kiện',
            note: row.note || '',
            pkgS: Number(row.pkgS) || 0,
            pkgM: Number(row.pkgM) || 0,
            pkgL: Number(row.pkgL) || 0,
            pkgBagSmall: Number(row.pkgBagSmall) || 0,
            pkgBagMedium: Number(row.pkgBagMedium) || 0,
            pkgBagLarge: Number(row.pkgBagLarge) || 0,
            pkgOther: Number(row.pkgOther) || 0,
            totalPackages: Number(row.totalPackages) || 0,
            volS: Number(row.volS) || 0,
            volM: Number(row.volM) || 0,
            volL: Number(row.volL) || 0,
            volBagSmall: Number(row.volBagSmall) || 0,
            volBagMedium: Number(row.volBagMedium) || 0,
            volBagLarge: Number(row.volBagLarge) || 0,
            volOther: Number(row.volOther) || 0,
            totalVolume: Number(row.totalVolume) || 0,
            dest_id: row.dest_id || '',
            source_id: row.source_id || '',
            employee: row.employee || '',
            address: row.address || '',
            ward: row.ward || '',
            district: row.district || '',
            province: row.province || '',
          };

          // Add to Google Sheets
          await googleSheetsService.addRecord('Transfers', normalizedTransfer, spreadsheetId);
          imported++;
          existingIds.add(transferId);
        } catch (error) {
          console.error('Error importing transfer:', error);
          errors++;
        }
      }

      console.log(
        `✅ Import completed: ${imported} imported, ${duplicated} duplicated, ${errors} errors`
      );

      res.json({
        success: true,
        imported,
        duplicated,
        errors,
        total: rows.length,
      });
    } catch (error) {
      console.error('❌ POST /api/transfers/import error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to import transfers',
      });
    }
  })
);

// GET /api/transfers/export - Export transfers to CSV
router.get(
  '/export',
  authenticate,
  requirePermission('transfers:view'),
  catchAsync(async (req, res) => {
    try {
      const { spreadsheetId } = req.query;

      // Get all transfers
      const transfers = await googleSheetsService.getAllRecords('Transfers', spreadsheetId);

      if (!transfers || transfers.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'No transfers found to export',
        });
      }

      // Create CSV content
      const headers = TRANSFERS_HEADERS;
      const csvRows = [
        headers.join(','),
        ...transfers.map((transfer) =>
          headers
            .map((header) => {
              const value = transfer[header] || '';
              // Escape commas and quotes in CSV
              const stringValue = String(value);
              if (stringValue.includes(',') || stringValue.includes('"')) {
                return `"${stringValue.replace(/"/g, '""')}"`;
              }
              return stringValue;
            })
            .join(',')
        ),
      ];

      const csvContent = csvRows.join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="transfers.csv"');
      res.send(csvContent);
    } catch (error) {
      console.error('❌ GET /api/transfers/export error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to export transfers',
      });
    }
  })
);

// PUT /api/transfers/:id - Update transfer
router.put(
  '/:id',
  authenticate,
  requirePermission('transfers:update'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const { spreadsheetId } = req.query;

      // Update transfer in Google Sheets
      const updatedTransfer = await googleSheetsService.updateRecord(
        'Transfers',
        { transfer_id: id },
        updates,
        spreadsheetId
      );

      if (!updatedTransfer) {
        return res.status(404).json({
          success: false,
          error: 'Transfer not found',
        });
      }

      const normalizedTransfer = normalizeTransferData(updatedTransfer);

      res.json({
        success: true,
        data: normalizedTransfer,
      });
    } catch (error) {
      console.error('❌ PUT /api/transfers/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update transfer',
      });
    }
  })
);

// DELETE /api/transfers/:id - Delete transfer
router.delete(
  '/:id',
  authenticate,
  requirePermission('transfers:delete'),
  catchAsync(async (req, res) => {
    try {
      const { id } = req.params;
      const { spreadsheetId } = req.query;

      // Delete transfer from Google Sheets
      const deleted = await googleSheetsService.deleteRecord(
        'Transfers',
        { transfer_id: id },
        spreadsheetId
      );

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Transfer not found',
        });
      }

      res.json({
        success: true,
        message: 'Transfer deleted successfully',
      });
    } catch (error) {
      console.error('❌ DELETE /api/transfers/:id error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete transfer',
      });
    }
  })
);

// DELETE /api/transfers/clear - Clear all transfers
router.delete(
  '/clear',
  authenticate,
  requirePermission('transfers:delete'),
  catchAsync(async (req, res) => {
    try {
      const { spreadsheetId } = req.query;

      // Clear all transfers from Google Sheets
      await googleSheetsService.clearSheet('Transfers', spreadsheetId);

      res.json({
        success: true,
        message: 'All transfers cleared successfully',
      });
    } catch (error) {
      console.error('❌ DELETE /api/transfers/clear error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to clear transfers',
      });
    }
  })
);

// POST /api/transfers/repair-headers - Repair sheet headers
router.post(
  '/repair-headers',
  authenticate,
  requirePermission('transfers:update'),
  catchAsync(async (req, res) => {
    try {
      const { spreadsheetId } = req.query;

      // Repair headers using Google Sheets service
      await googleSheetsService.ensureHeaders('Transfers', TRANSFERS_HEADERS, spreadsheetId);

      res.json({
        success: true,
        message: 'Transfer headers repaired successfully',
      });
    } catch (error) {
      console.error('❌ POST /api/transfers/repair-headers error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to repair headers',
      });
    }
  })
);

module.exports = router;
