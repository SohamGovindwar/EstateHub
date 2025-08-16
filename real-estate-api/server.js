const config = require('./config/config');
const app = require('./app');

const server = app.listen(config.PORT, () => {
  const baseUrl = config.getBaseUrl();
  console.log(`🚀 Server running on ${baseUrl}`);
  console.log(`📱 Environment: ${config.NODE_ENV}`);
});

module.exports = server;