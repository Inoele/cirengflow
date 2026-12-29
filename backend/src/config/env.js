import 'dotenv/config';

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || '';

if (!jwtSecret && nodeEnv === 'production') {
  throw new Error('JWT_SECRET wajib diatur pada mode production.');
}

export const env = {
  nodeEnv,
  port: toNumber(process.env.PORT, 4000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: toNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'cirengflow_db',
  },
  jwt: {
    secret: jwtSecret || 'cirengflow-dev-secret-ganti-di-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
};
