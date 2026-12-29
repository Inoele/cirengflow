import app from './app.js';
import { env } from './config/env.js';
import { closePool, pingDatabase } from './config/database.js';

const server = app.listen(env.port, async () => {
  console.log(`[CirengFlow API] Server berjalan di http://localhost:${env.port} (${env.nodeEnv})`);
  try {
    await pingDatabase();
    console.log(`[CirengFlow API] Pool MySQL terhubung (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (err) {
    console.warn(`[CirengFlow API] Peringatan: MySQL belum terhubung (${err.code || err.message})`);
  }
});

const shutdown = async (signal) => {
  console.log(`\n[CirengFlow API] Menerima ${signal}, menutup server...`);
  server.close(async () => {
    try {
      await closePool();
    } finally {
      process.exit(0);
    }
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
