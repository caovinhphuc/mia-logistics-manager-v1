// server/src/utils/createUser.js
const googleSheetsService = require('../services/googleSheetsService');
require('dotenv').config();

// Simple hash function (same as in auth routes)
function simpleHash(password) {
  return Buffer.from(password + 'salt').toString('base64');
}

// Role mapping
const roleMap = {
  admin: '1',
  manager: '2',
  driver: '3',
  customer: '4',
  guest: '5',
};

// Role descriptions
const roleDescriptions = {
  1: 'Admin - Full permissions (users, orders, carriers)',
  2: 'Manager - Read users, Read/Write orders & carriers',
  3: 'Driver - Read/Write orders only',
  4: 'Customer - Read orders only',
  5: 'Guest - No permissions',
};

async function createUser(userData) {
  try {
    console.log('🔄 Đang khởi tạo Google Sheets service...');
    await googleSheetsService.initialize();

    console.log('📋 Đang tạo user mới...');
    console.log(`  • Email: ${userData.email}`);
    console.log(`  • Full Name: ${userData.fullName}`);
    console.log(
      `  • Role: ${userData.role} (${roleDescriptions[roleMap[userData.role]]})`
    );
    console.log(`  • Password: ${userData.password}`);

    // Check if user already exists
    const users = await googleSheetsService.getAllRecords('Users');
    const existingUser = users.find(
      (u) => u.email.toLowerCase() === userData.email.toLowerCase()
    );

    if (existingUser) {
      console.log(`❌ User với email ${userData.email} đã tồn tại!`);
      return null;
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email: userData.email.toLowerCase(),
      passwordHash: simpleHash(userData.password),
      fullName: userData.fullName,
      roleId: roleMap[userData.role] || '4',
      status: userData.status || 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add to Google Sheets
    const createdUser = await googleSheetsService.addRecord('Users', newUser);

    console.log('✅ Tạo user thành công!');
    console.log('\n📊 Thông tin user mới:');
    console.log(`  • ID: ${createdUser.id}`);
    console.log(`  • Email: ${createdUser.email}`);
    console.log(`  • Full Name: ${createdUser.fullName}`);
    console.log(
      `  • Role ID: ${createdUser.roleId} (${roleDescriptions[createdUser.roleId]})`
    );
    console.log(`  • Status: ${createdUser.status}`);
    console.log(`  • Created: ${createdUser.createdAt}`);

    return createdUser;
  } catch (error) {
    console.error('❌ Lỗi khi tạo user:', error.message);
    throw error;
  }
}

// Interactive user creation
async function createUserInteractive() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (prompt) =>
    new Promise((resolve) => rl.question(prompt, resolve));

  try {
    console.log('🎯 TẠO USER MỚI CHO MIA LOGISTICS MANAGER');
    console.log('='.repeat(50));

    const email = await question('📧 Email: ');
    const fullName = await question('👤 Full Name: ');
    const password = await question('🔑 Password: ');

    console.log('\n📋 Chọn role:');
    console.log('  1. admin - Full permissions');
    console.log('  2. manager - Read users, Read/Write orders & carriers');
    console.log('  3. driver - Read/Write orders only');
    console.log('  4. customer - Read orders only');
    console.log('  5. guest - No permissions');

    const roleChoice = await question('🎭 Role (1-5): ');
    const roleMapReverse = {
      1: 'admin',
      2: 'manager',
      3: 'driver',
      4: 'customer',
      5: 'guest',
    };

    const role = roleMapReverse[roleChoice] || 'customer';

    const status =
      (await question('📊 Status (active/inactive) [active]: ')) || 'active';

    rl.close();

    const userData = {
      email,
      fullName,
      password,
      role,
      status,
    };

    const createdUser = await createUser(userData);

    if (createdUser) {
      console.log('\n🎉 TẠO USER THÀNH CÔNG!');
      console.log('='.repeat(50));
      console.log(`📧 Email: ${createdUser.email}`);
      console.log(`🔑 Password: ${password}`);
      console.log(`👤 Name: ${createdUser.fullName}`);
      console.log(`🎭 Role: ${role} (${roleDescriptions[createdUser.roleId]})`);
      console.log('='.repeat(50));
    }
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    rl.close();
  }
}

// Command line usage
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    // Interactive mode
    createUserInteractive();
  } else if (args.length >= 3) {
    // Command line mode
    const userData = {
      email: args[0],
      fullName: args[1],
      password: args[2],
      role: args[3] || 'customer',
      status: args[4] || 'active',
    };

    createUser(userData)
      .then((user) => {
        if (user) {
          console.log('\n🎉 TẠO USER THÀNH CÔNG!');
          console.log(`📧 ${user.email} / ${args[2]}`);
        }
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Lỗi:', error.message);
        process.exit(1);
      });
  } else {
    console.log('📋 Cách sử dụng:');
    console.log('  Interactive mode: node createUser.js');
    console.log(
      '  Command line: node createUser.js <email> <fullName> <password> [role] [status]'
    );
    console.log('\n📋 Ví dụ:');
    console.log('  node createUser.js');
    console.log(
      '  node createUser.js test@example.com "Test User" password123 customer active'
    );
  }
}

module.exports = { createUser, createUserInteractive };
