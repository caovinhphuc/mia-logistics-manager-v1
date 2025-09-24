// Test password hash
const bcrypt = require('bcrypt');

async function testPassword() {
  const hash = '$2b$12$1zFpdS25xt3.Ec7queVEYuIXgWFsNxaIPl7KW9zkWxJAEPrW.yD7m';
  const passwords = ['admin123', 'admin', 'password', '123456', 'mia123'];

  console.log('🔐 Testing passwords against hash...\n');

  for (const password of passwords) {
    try {
      const isValid = await bcrypt.compare(password, hash);
      console.log(`Password "${password}": ${isValid ? '✅ VALID' : '❌ Invalid'}`);
    } catch (error) {
      console.log(`Password "${password}": 💥 Error - ${error.message}`);
    }
  }
}

testPassword().catch(console.error);
