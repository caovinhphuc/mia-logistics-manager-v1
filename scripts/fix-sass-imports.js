#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const glob = require('glob')

// Tìm tất cả file .scss
const scssFiles = glob.sync('src/**/*.scss', { cwd: process.cwd() })

console.log(`Found ${scssFiles.length} SCSS files to process...`)

scssFiles.forEach((filePath) => {
  const fullPath = path.join(process.cwd(), filePath)

  try {
    let content = fs.readFileSync(fullPath, 'utf8')
    let hasChanges = false

    // Thay thế @import bằng @use
    const importRegex = /@import\s+["']([^"']+)["'];?/g
    const newContent = content.replace(importRegex, (match, importPath) => {
      hasChanges = true
      return `@use "${importPath}" as *;`
    })

    if (hasChanges) {
      fs.writeFileSync(fullPath, newContent, 'utf8')
      console.log(`✅ Updated: ${filePath}`)
    } else {
      console.log(`⏭️  Skipped: ${filePath} (no @import found)`)
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message)
  }
})

console.log('\n🎉 SCSS import migration completed!')
