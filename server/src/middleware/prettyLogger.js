// server/src/middleware/prettyLogger.js
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
};

// Function to get status color
function getStatusColor(status) {
  if (status >= 200 && status < 300) return colors.green;
  if (status >= 300 && status < 400) return colors.blue;
  if (status >= 400 && status < 500) return colors.yellow;
  if (status >= 500) return colors.red;
  return colors.white;
}

// Function to get method color
function getMethodColor(method) {
  switch (method) {
    case 'GET':
      return colors.blue;
    case 'POST':
      return colors.green;
    case 'PUT':
      return colors.yellow;
    case 'DELETE':
      return colors.red;
    case 'PATCH':
      return colors.magenta;
    default:
      return colors.white;
  }
}

// Function to format duration
function formatDuration(duration) {
  if (duration < 100) return `${colors.green}${duration.toFixed(1)}ms${colors.reset}`;
  if (duration < 1000) return `${colors.yellow}${duration.toFixed(1)}ms${colors.reset}`;
  return `${colors.red}${duration.toFixed(1)}ms${colors.reset}`;
}

// Function to get user agent icon
function getUserAgentIcon(userAgent) {
  if (userAgent.includes('Chrome')) return '🌐';
  if (userAgent.includes('Firefox')) return '🦊';
  if (userAgent.includes('Safari')) return '🧭';
  if (userAgent.includes('Edge')) return '🌊';
  if (userAgent.includes('curl')) return '📡';
  if (userAgent.includes('Postman')) return '📮';
  return '💻';
}

// Function to get endpoint icon
function getEndpointIcon(url) {
  if (url.includes('/health')) return '💚';
  if (url.includes('/login')) return '🔐';
  if (url.includes('/api/sheets')) return '📊';
  if (url.includes('/api/auth')) return '🔑';
  if (url.includes('/api/carriers')) return '🚛';
  if (url.includes('/api/employees')) return '👥';
  if (url.includes('/api/locations')) return '📍';
  if (url.includes('/api/transfers')) return '🔄';
  if (url.includes('/api/logs')) return '📝';
  return '🔗';
}

// Pretty logger middleware
function prettyLogger(req, res, next) {
  const start = Date.now();

  // Override res.end to capture response
  const originalEnd = res.end;
  res.end = function (chunk, encoding) {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const method = req.method;
    const url = req.url;
    const userAgent = req.get('User-Agent') || 'Unknown';
    const ip = req.ip || req.connection.remoteAddress;
    const timestamp = new Date().toISOString();

    // Get colors and icons
    const statusColor = getStatusColor(status);
    const methodColor = getMethodColor(method);
    const durationFormatted = formatDuration(duration);
    const userAgentIcon = getUserAgentIcon(userAgent);
    const endpointIcon = getEndpointIcon(url);

    // Format timestamp
    const time = new Date().toLocaleTimeString('vi-VN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    // Create pretty log line
    const logLine = [
      `${colors.dim}[${time}]${colors.reset}`,
      `${endpointIcon} ${methodColor}${method.padEnd(6)}${colors.reset}`,
      `${statusColor}${status}${colors.reset}`,
      `${durationFormatted}`,
      `${colors.cyan}${url}${colors.reset}`,
      `${colors.dim}${userAgentIcon} ${ip}${colors.reset}`,
    ].join(' ');

    // Log to console
    console.log(logLine);

    // Call original end
    originalEnd.call(this, chunk, encoding);
  };

  next();
}

module.exports = { prettyLogger };
