// server/src/utils/listUsers.js
const googleSheetsService = require('../services/googleSheetsService');
require('dotenv').config();

// Role descriptions
const roleDescriptions = {
  1: 'Admin - Full permissions',
  2: 'Manager - Read users, Read/Write orders & carriers',
  3: 'Driver - Read/Write orders only',
  4: 'Customer - Read orders only',
  5: 'Guest - No permissions',
};

async function listUsers() {
  try {
    console.log('🔄 Đang khởi tạo Google Sheets service...');
    await googleSheetsService.initialize();

    console.log('📋 Đang lấy danh sách users...');
    const users = await googleSheetsService.getAllRecords('Users');

    if (!users || users.length === 0) {
      console.log('❌ Không tìm thấy users nào!');
      return;
    }

    console.log(`\n📊 Tổng cộng: ${users.length} users`);
    console.log('='.repeat(80));
    console.log(
      'ID'.padEnd(15) +
        'Email'.padEnd(30) +
        'Name'.padEnd(20) +
        'Role'.padEnd(15) +
        'Status'
    );
    console.log('='.repeat(80));

    users.forEach((user, index) => {
      const id = user.id || 'N/A';
      const email = user.email || 'N/A';
      const name = user.fullName || 'N/A';
      const role = roleDescriptions[user.roleId] || 'Unknown';
      const status = user.status || 'N/A';

      console.log(
        id.padEnd(15) +
          email.padEnd(30) +
          name.padEnd(20) +
          role.padEnd(25) +
          status
      );
    });

    console.log('='.repeat(80));

    // Summary by role
    const roleCount = {};
    users.forEach((user) => {
      const roleId = user.roleId || 'unknown';
      roleCount[roleId] = (roleCount[roleId] || 0) + 1;
    });

    console.log('\n📊 Thống kê theo role:');
    Object.entries(roleCount).forEach(([roleId, count]) => {
      const roleDesc = roleDescriptions[roleId] || 'Unknown';
      console.log(`  • ${roleDesc}: ${count} users`);
    });

    // Summary by status
    const statusCount = {};
    users.forEach((user) => {
      const status = user.status || 'unknown';
      statusCount[status] = (statusCount[status] || 0) + 1;
    });

    console.log('\n📊 Thống kê theo status:');
    Object.entries(statusCount).forEach(([status, count]) => {
      console.log(`  • ${status}: ${count} users`);
    });
  } catch (error) {
    console.error('❌ Lỗi khi lấy danh sách users:', error.message);
    throw error;
  }
}

// Run the script
if (require.main === module) {
  listUsers()
    .then(() => {
      console.log('\n✅ Script hoàn tất!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script thất bại:', error.message);
      process.exit(1);
    });
}

module.exports = { listUsers };
