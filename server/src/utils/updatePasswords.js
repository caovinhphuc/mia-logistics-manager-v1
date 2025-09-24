// server/src/utils/updatePasswords.js
const googleSheetsService = require('../services/googleSheetsService');
require('dotenv').config();

// Simple hash function (same as in auth routes)
function simpleHash(password) {
  return Buffer.from(password + 'salt').toString('base64');
}

async function updateAllPasswords() {
  try {
    console.log('🔄 Đang khởi tạo Google Sheets service...');
    await googleSheetsService.initialize();

    console.log('📋 Đang lấy danh sách users...');
    const users = await googleSheetsService.getAllRecords('Users');

    if (!users || users.length === 0) {
      console.log('❌ Không tìm thấy users nào trong Google Sheets');
      return;
    }

    console.log(`📊 Tìm thấy ${users.length} users:`);
    users.forEach((user, index) => {
      console.log(
        `  ${index + 1}. ${user.email} (${user.fullName}) - Role: ${user.roleId}`
      );
    });

    const newPassword = 'Test123';
    const newPasswordHash = simpleHash(newPassword);

    console.log(
      `\n🔐 Đang cập nhật mật khẩu cho tất cả users thành: "${newPassword}"`
    );
    console.log(`🔑 Password hash: ${newPasswordHash}`);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      try {
        console.log(
          `\n📝 Cập nhật user ${i + 1}/${users.length}: ${user.email}`
        );

        // Update password hash
        const updatedUser = await googleSheetsService.updateRecord(
          'Users',
          i, // row index
          {
            passwordHash: newPasswordHash,
            updatedAt: new Date().toISOString(),
          }
        );

        console.log(`✅ Thành công: ${user.email}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Lỗi khi cập nhật ${user.email}:`, error.message);
        errorCount++;
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 KẾT QUẢ CẬP NHẬT MẬT KHẨU:');
    console.log(`✅ Thành công: ${successCount} users`);
    console.log(`❌ Lỗi: ${errorCount} users`);
    console.log(`📋 Tổng cộng: ${users.length} users`);
    console.log('='.repeat(50));

    if (successCount > 0) {
      console.log('\n🎉 Cập nhật mật khẩu hoàn tất!');
      console.log('🔑 Tất cả users giờ có mật khẩu: Test123');
      console.log('\n📋 Danh sách test accounts:');
      users.forEach((user, index) => {
        if (index < successCount) {
          console.log(`  • ${user.email} / Test123`);
        }
      });
    }
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật mật khẩu:', error);
  }
}

// Run the script
if (require.main === module) {
  updateAllPasswords()
    .then(() => {
      console.log('\n✅ Script hoàn tất!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script thất bại:', error);
      process.exit(1);
    });
}

module.exports = { updateAllPasswords };
