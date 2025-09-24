// server/src/utils/testPasswordUpdate.js
// Test script để tạo mock data và test password update

// Simple hash function (same as in auth routes)
function simpleHash(password) {
  return Buffer.from(password + 'salt').toString('base64');
}

// Mock Google Sheets data
const mockUsers = [
  {
    id: '1',
    email: 'admin@mia-logistics.com',
    passwordHash: simpleHash('admin123'),
    fullName: 'Admin User',
    roleId: '1',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    email: 'manager@mia-logistics.com',
    passwordHash: simpleHash('manager123'),
    fullName: 'Manager User',
    roleId: '2',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    email: 'driver@mia-logistics.com',
    passwordHash: simpleHash('driver123'),
    fullName: 'Driver User',
    roleId: '3',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    email: 'customer@mia-logistics.com',
    passwordHash: simpleHash('customer123'),
    fullName: 'Customer User',
    roleId: '4',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function testPasswordUpdate() {
  console.log('🧪 TEST: Cập nhật mật khẩu cho tất cả users');
  console.log('='.repeat(60));

  console.log('\n📋 Danh sách users hiện tại:');
  mockUsers.forEach((user, index) => {
    console.log(
      `  ${index + 1}. ${user.email} (${user.fullName}) - Role: ${user.roleId}`
    );
    console.log(`     Password hash: ${user.passwordHash}`);
  });

  const newPassword = 'Test123';
  const newPasswordHash = simpleHash(newPassword);

  console.log(
    `\n🔐 Cập nhật mật khẩu cho tất cả users thành: "${newPassword}"`
  );
  console.log(`🔑 Password hash mới: ${newPasswordHash}`);

  // Update all users
  const updatedUsers = mockUsers.map((user) => ({
    ...user,
    passwordHash: newPasswordHash,
    updatedAt: new Date().toISOString(),
  }));

  console.log('\n✅ Cập nhật hoàn tất!');
  console.log('\n📋 Danh sách users sau khi cập nhật:');
  updatedUsers.forEach((user, index) => {
    console.log(
      `  ${index + 1}. ${user.email} (${user.fullName}) - Role: ${user.roleId}`
    );
    console.log(`     Password hash: ${user.passwordHash}`);
  });

  console.log('\n🎉 TEST ACCOUNTS:');
  console.log('='.repeat(40));
  updatedUsers.forEach((user, index) => {
    console.log(`  ${index + 1}. ${user.email} / Test123`);
  });

  console.log('\n📊 Tổng kết:');
  console.log(`  • Tổng số users: ${updatedUsers.length}`);
  console.log(`  • Mật khẩu mới: Test123`);
  console.log(`  • Password hash: ${newPasswordHash}`);

  // Test password verification
  console.log('\n🔍 Test password verification:');
  updatedUsers.forEach((user, index) => {
    const testPassword = 'Test123';
    const testHash = simpleHash(testPassword);
    const isValid = testHash === user.passwordHash;
    console.log(
      `  ${index + 1}. ${user.email}: ${isValid ? '✅ Valid' : '❌ Invalid'}`
    );
  });

  console.log('\n' + '='.repeat(60));
  console.log('✅ TEST HOÀN TẤT!');
  console.log('🔑 Tất cả users giờ có mật khẩu: Test123');
  console.log('='.repeat(60));
}

// Run the test
testPasswordUpdate();
