// server/src/services/googleSheetsService.js
const { GoogleSpreadsheet } = require('google-spreadsheet')
const { JWT } = require('google-auth-library')

class GoogleSheetsService {
  constructor() {
    this.doc = null
    this.initialized = false
  }

  async initialize() {
    if (this.initialized) return

    try {
      // Service account credentials from file path
      const serviceAccountKeyPath = process.env.SERVICE_ACCOUNT_KEY
      const spreadsheetId = process.env.SHEET_ID

      if (!serviceAccountKeyPath || !spreadsheetId) {
        throw new Error('Missing Google Sheets credentials in environment variables')
      }

      // Initialize Google Sheets
      this.doc = new GoogleSpreadsheet(spreadsheetId)

      // Load service account credentials from file
      const serviceAccountAuth = require(serviceAccountKeyPath)

      // Use service account authentication (correct API for v4.1.5)
      const { JWT } = require('google-auth-library')
      const jwtClient = new JWT({
        email: serviceAccountAuth.client_email,
        key: serviceAccountAuth.private_key,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      })

      this.doc.auth = jwtClient
      await this.doc.loadInfo()

      // Create Users sheet if it doesn't exist
      await this.ensureUsersSheet()

      this.initialized = true
      console.log('📊 =======================================')
      console.log('✅ GOOGLE SHEETS - Khởi tạo thành công!')
      console.log('📊 =======================================')
      console.log(`� Tên file: ${this.doc.title}`)
      console.log(`📋 Số sheet: ${this.doc.sheetCount}`)
      console.log('📊 =======================================')
    } catch (error) {
      console.log('📊 =======================================')
      console.error('❌ GOOGLE SHEETS - Lỗi khởi tạo!')
      console.error('📊 =======================================')
      console.error('🔥 Chi tiết lỗi:', error.message)
      console.log('📊 =======================================')
      throw error
    }
  }

  async getSheet(sheetName) {
    await this.initialize()
    return this.doc.sheetsByTitle[sheetName]
  }

  async getAllRecords(sheetName) {
    try {
      const sheet = await this.getSheet(sheetName)
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`)
      }

      const rows = await sheet.getRows()
      return rows.map((row) => row.toObject())
    } catch (error) {
      console.error(`Error getting records from ${sheetName}:`, error.message)
      throw error
    }
  }

  async addRecord(sheetName, data) {
    try {
      const sheet = await this.getSheet(sheetName)
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`)
      }

      const row = await sheet.addRow(data)
      return row.toObject()
    } catch (error) {
      console.error(`Error adding record to ${sheetName}:`, error.message)
      throw error
    }
  }

  async updateRecord(sheetName, rowIndex, data) {
    try {
      const sheet = await this.getSheet(sheetName)
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`)
      }

      const rows = await sheet.getRows()
      if (rowIndex >= rows.length) {
        throw new Error(`Row index ${rowIndex} out of range`)
      }

      const row = rows[rowIndex]
      Object.assign(row, data)
      await row.save()

      return row.toObject()
    } catch (error) {
      console.error(`Error updating record in ${sheetName}:`, error.message)
      throw error
    }
  }

  async deleteRecord(sheetName, rowIndex) {
    try {
      const sheet = await this.getSheet(sheetName)
      if (!sheet) {
        throw new Error(`Sheet "${sheetName}" not found`)
      }

      const rows = await sheet.getRows()
      if (rowIndex >= rows.length) {
        throw new Error(`Row index ${rowIndex} out of range`)
      }

      const row = rows[rowIndex]
      await row.delete()

      return true
    } catch (error) {
      console.error(`Error deleting record from ${sheetName}:`, error.message)
      throw error
    }
  }

  async getSheetInfo() {
    await this.initialize()
    return {
      title: this.doc.title,
      sheetCount: this.doc.sheetCount,
      sheets: Object.keys(this.doc.sheetsByTitle),
    }
  }

  async ensureUsersSheet() {
    try {
      let usersSheet = this.doc.sheetsByTitle['Users']
      if (!usersSheet) {
        usersSheet = await this.doc.addSheet({
          title: 'Users',
          headerValues: [
            'id',
            'email',
            'passwordHash',
            'fullName',
            'roleId',
            'status',
            'createdAt',
            'updatedAt',
          ],
        })

        // Add sample admin user
        await usersSheet.addRows([
          {
            id: '1',
            email: 'admin@mia-logistics.com',
            passwordHash: Buffer.from('admin123' + 'salt').toString('base64'),
            fullName: 'Admin User',
            roleId: '1',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: '2',
            email: 'manager@mia-logistics.com',
            passwordHash: Buffer.from('manager123' + 'salt').toString('base64'),
            fullName: 'Manager User',
            roleId: '2',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ])

        console.log('✅ GOOGLE SHEETS - Tạo sheet Users thành công với dữ liệu mẫu!')
      }
    } catch (error) {
      console.error('Error ensuring Users sheet:', error)
    }
  }
}

module.exports = new GoogleSheetsService()
