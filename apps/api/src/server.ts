// ═══════════════════════════════════════════════════
// Mission100 — HTTP Server with Graceful Shutdown
// ═══════════════════════════════════════════════════

import app from './app';
import { env } from './config';
import { connectDB, closeConnection } from './config/database';
import logger from './config/logger';

const server = app.listen(env.port, async () => {
  try {
    await connectDB();
    logger.info(`🏥 Mission100 API running on port ${env.port}`);
    logger.info(`📋 Environment: ${env.nodeEnv}`);
    logger.info(`🔗 Health check: ${env.apiUrl}/health`);
  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB. Server started but DB unavailable.', error);
    logger.info(`🏥 Mission100 API running on port ${env.port} (DB connection pending)`);
  }
});

// ─── Graceful Shutdown ───
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  server.close(async () => {
    logger.info('HTTP server closed.');
    await closeConnection();
    logger.info('Database connection closed.');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

export default server;
