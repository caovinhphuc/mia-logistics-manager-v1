// server/src/services/googleDriveService.js
const { google } = require('googleapis')
const fs = require('fs')
const path = require('path')

class GoogleDriveService {
  constructor() {
    this.drive = null
    this.auth = null
    this.initialized = false
    this.folderId = null // MIA Logistics folder ID
  }

  async initialize() {
    if (this.initialized) return

    try {
      console.log('☁️ =======================================')
      console.log('📁 GOOGLE DRIVE - Đang khởi tạo...')
      console.log('☁️ =======================================')

      // Load service account credentials
      const serviceAccountKeyPath = process.env.SERVICE_ACCOUNT_KEY

      if (!serviceAccountKeyPath) {
        throw new Error('SERVICE_ACCOUNT_KEY not found in environment variables')
      }

      // Check if credentials file exists
      if (!fs.existsSync(serviceAccountKeyPath)) {
        throw new Error(`Service account file not found: ${serviceAccountKeyPath}`)
      }

      const credentials = require(serviceAccountKeyPath)

      // Create JWT auth
      this.auth = new google.auth.JWT(credentials.client_email, null, credentials.private_key, [
        'https://www.googleapis.com/auth/drive',
      ])

      // Initialize Google Drive API
      this.drive = google.drive({ version: 'v3', auth: this.auth })

      // Test connection
      await this.auth.authorize()

      // Create or get MIA Logistics folder
      await this.ensureMainFolder()

      this.initialized = true

      console.log('☁️ =======================================')
      console.log('✅ GOOGLE DRIVE - Khởi tạo thành công!')
      console.log('☁️ =======================================')
      console.log(`📁 Main Folder ID: ${this.folderId}`)
      console.log('🔐 Authentication: Service Account')
      console.log('📊 Permissions: Read/Write')
      console.log('☁️ =======================================')
    } catch (error) {
      console.log('☁️ =======================================')
      console.error('❌ GOOGLE DRIVE - Lỗi khởi tạo!')
      console.log('☁️ =======================================')
      console.error('🔥 Chi tiết lỗi:', error.message)
      console.log('☁️ =======================================')
      throw error
    }
  }

  // Ensure main MIA Logistics folder exists
  async ensureMainFolder() {
    try {
      const folderName = 'MIA Logistics Manager'

      // Search for existing folder
      const response = await this.drive.files.list({
        q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: 'files(id, name)',
      })

      if (response.data.files.length > 0) {
        this.folderId = response.data.files[0].id
        console.log(`📁 Folder existing: ${folderName}`)
      } else {
        // Create new folder
        const folderMetadata = {
          name: folderName,
          mimeType: 'application/vnd.google-apps.folder',
        }

        const folder = await this.drive.files.create({
          resource: folderMetadata,
          fields: 'id',
        })

        this.folderId = folder.data.id
        console.log(`📁 Folder created: ${folderName}`)
      }

      // Create subfolders
      await this.createSubFolders()
    } catch (error) {
      console.error('Error ensuring main folder:', error)
      throw error
    }
  }

  // Create necessary subfolders
  async createSubFolders() {
    const subFolders = ['Documents', 'Reports', 'Invoices', 'Contracts', 'Images', 'Backups']

    for (const folderName of subFolders) {
      await this.createFolder(folderName, this.folderId)
    }
  }

  // Create a folder
  async createFolder(name, parentId = null) {
    try {
      const parent = parentId || this.folderId

      // Check if folder already exists
      const query = parentId
        ? `name='${name}' and '${parent}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`
        : `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`

      const response = await this.drive.files.list({
        q: query,
        fields: 'files(id, name)',
      })

      if (response.data.files.length > 0) {
        return response.data.files[0].id
      }

      // Create new folder
      const folderMetadata = {
        name: name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: parent ? [parent] : undefined,
      }

      const folder = await this.drive.files.create({
        resource: folderMetadata,
        fields: 'id',
      })

      console.log(`📁 Subfolder created: ${name}`)
      return folder.data.id
    } catch (error) {
      console.error(`Error creating folder ${name}:`, error)
      throw error
    }
  }

  // Upload a file
  async uploadFile(filePath, fileName = null, folderId = null) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const name = fileName || path.basename(filePath)
      const parent = folderId || this.folderId

      const fileMetadata = {
        name: name,
        parents: parent ? [parent] : undefined,
      }

      const media = {
        mimeType: this.getMimeType(filePath),
        body: fs.createReadStream(filePath),
      }

      const response = await this.drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, name, size, mimeType, createdTime',
      })

      console.log(`📤 File uploaded: ${name} (${response.data.id})`)
      return response.data
    } catch (error) {
      console.error(`Error uploading file ${filePath}:`, error)
      throw error
    }
  }

  // Download a file
  async downloadFile(fileId, downloadPath) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        alt: 'media',
      })

      const writer = fs.createWriteStream(downloadPath)
      response.data.pipe(writer)

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log(`📥 File downloaded: ${downloadPath}`)
          resolve(downloadPath)
        })
        writer.on('error', reject)
      })
    } catch (error) {
      console.error(`Error downloading file ${fileId}:`, error)
      throw error
    }
  }

  // List files in a folder
  async listFiles(folderId = null, pageSize = 10) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const parent = folderId || this.folderId
      const query = parent ? `'${parent}' in parents and trashed=false` : 'trashed=false'

      const response = await this.drive.files.list({
        q: query,
        pageSize: pageSize,
        fields: 'nextPageToken, files(id, name, size, mimeType, createdTime, modifiedTime)',
        orderBy: 'modifiedTime desc',
      })

      return response.data.files
    } catch (error) {
      console.error('Error listing files:', error)
      throw error
    }
  }

  // Delete a file
  async deleteFile(fileId) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      await this.drive.files.delete({
        fileId: fileId,
      })

      console.log(`🗑️ File deleted: ${fileId}`)
      return true
    } catch (error) {
      console.error(`Error deleting file ${fileId}:`, error)
      throw error
    }
  }

  // Get file info
  async getFileInfo(fileId) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, size, mimeType, createdTime, modifiedTime, parents',
      })

      return response.data
    } catch (error) {
      console.error(`Error getting file info ${fileId}:`, error)
      throw error
    }
  }

  // Share a file
  async shareFile(fileId, email, role = 'reader') {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const permission = {
        type: 'user',
        role: role, // 'reader', 'writer', 'commenter'
        emailAddress: email,
      }

      const response = await this.drive.permissions.create({
        fileId: fileId,
        resource: permission,
        sendNotificationEmail: true,
      })

      console.log(`🔗 File shared with ${email} as ${role}`)
      return response.data
    } catch (error) {
      console.error(`Error sharing file ${fileId}:`, error)
      throw error
    }
  }

  // Create backup of important files
  async createBackup(backupName = null) {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const timestamp = new Date().toISOString().split('T')[0]
      const name = backupName || `MIA_Backup_${timestamp}`

      // Create backup folder
      const backupFolderId = await this.createFolder(name, null)

      // Backup configuration files
      const configFiles = ['server/.env', 'server/package.json', 'package.json']

      const backupResults = []

      for (const file of configFiles) {
        const fullPath = path.resolve(file)
        if (fs.existsSync(fullPath)) {
          try {
            const result = await this.uploadFile(fullPath, path.basename(file), backupFolderId)
            backupResults.push(result)
          } catch (error) {
            console.error(`Failed to backup ${file}:`, error.message)
          }
        }
      }

      console.log(`💾 Backup created: ${name} (${backupResults.length} files)`)
      return { folderId: backupFolderId, files: backupResults }
    } catch (error) {
      console.error('Error creating backup:', error)
      throw error
    }
  }

  // Get MIME type based on file extension
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase()
    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.txt': 'text/plain',
      '.json': 'application/json',
      '.zip': 'application/zip',
    }

    return mimeTypes[ext] || 'application/octet-stream'
  }

  // Get storage quota info
  async getStorageInfo() {
    if (!this.initialized) {
      throw new Error('Google Drive service not initialized')
    }

    try {
      const response = await this.drive.about.get({
        fields: 'storageQuota',
      })

      const quota = response.data.storageQuota
      const used = parseInt(quota.usage) || 0
      const limit = parseInt(quota.limit) || 0
      const available = limit - used

      return {
        used: this.formatBytes(used),
        limit: this.formatBytes(limit),
        available: this.formatBytes(available),
        usedRaw: used,
        limitRaw: limit,
        availableRaw: available,
        usagePercentage: limit > 0 ? ((used / limit) * 100).toFixed(2) : 0,
      }
    } catch (error) {
      console.error('Error getting storage info:', error)
      throw error
    }
  }

  // Format bytes to human readable
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Get service info
  getServiceInfo() {
    return {
      isInitialized: this.initialized,
      folderId: this.folderId,
      hasAuth: !!this.auth,
      hasDriveAPI: !!this.drive,
    }
  }
}

module.exports = new GoogleDriveService()
