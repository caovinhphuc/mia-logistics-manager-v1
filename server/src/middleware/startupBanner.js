// server/src/middleware/startupBanner.js
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlue: '\x1b[44m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgRed: '\x1b[41m',
};

function printStartupBanner() {
  console.log('\n' + '='.repeat(80));
  console.log(
    `${colors.bright}${colors.cyan}🚀 MIA LOGISTICS MANAGER - BACKEND SERVER${colors.reset}`
  );
  console.log('='.repeat(80));
  console.log(`${colors.green}✅ Server Status:${colors.reset} Running`);
  console.log(
    `${colors.blue}🌐 Environment:${colors.reset} ${process.env.NODE_ENV || 'development'}`
  );
  console.log(`${colors.yellow}📊 Port:${colors.reset} ${process.env.PORT || 5050}`);
  console.log(`${colors.magenta}⏰ Started:${colors.reset} ${new Date().toLocaleString('vi-VN')}`);
  console.log('='.repeat(80));

  // Service status
  console.log(`\n${colors.bright}📋 Service Configuration Status:${colors.reset}`);

  // Google Sheets Status
  if (process.env.SHEET_ID && process.env.SERVICE_ACCOUNT_KEY) {
    console.log(`${colors.green}✅ Google Sheets:${colors.reset} Configured`);
  } else {
    console.log(
      `${colors.yellow}⚠️  Google Sheets:${colors.reset} Not configured (SHEET_ID or SERVICE_ACCOUNT_KEY missing)`
    );
  }

  // Google Apps Script Status
  if (
    process.env.GOOGLE_APPS_SCRIPT_URL &&
    process.env.GOOGLE_APPS_SCRIPT_URL !== 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec'
  ) {
    console.log(`${colors.green}✅ Google Apps Script:${colors.reset} Configured`);
  } else {
    console.log(
      `${colors.yellow}⚠️  Google Apps Script:${colors.reset} Not configured (GOOGLE_APPS_SCRIPT_URL not set)`
    );
  }

  // Telegram Bot Status
  if (
    process.env.TELEGRAM_BOT_TOKEN &&
    process.env.TELEGRAM_BOT_TOKEN !== 'your_telegram_bot_token_here'
  ) {
    console.log(`${colors.green}✅ Telegram Bot:${colors.reset} Configured`);
  } else {
    console.log(
      `${colors.yellow}⚠️  Telegram Bot:${colors.reset} Not configured (TELEGRAM_BOT_TOKEN not set)`
    );
  }

  // Google Maps Status
  if (
    process.env.GOOGLE_MAPS_API_KEY &&
    process.env.GOOGLE_MAPS_API_KEY !== 'your_google_maps_api_key_here'
  ) {
    console.log(`${colors.green}✅ Google Maps:${colors.reset} Configured`);
  } else {
    console.log(
      `${colors.yellow}⚠️  Google Maps:${colors.reset} Not configured (GOOGLE_MAPS_API_KEY not set)`
    );
  }

  console.log('\n' + '='.repeat(80));
  console.log(
    `${colors.bright}${colors.green}🎉 Server is ready to accept connections!${colors.reset}`
  );
  console.log(
    `${colors.cyan}💡 To configure missing services, update your .env file${colors.reset}`
  );
  console.log('='.repeat(80) + '\n');
}

module.exports = { printStartupBanner };
