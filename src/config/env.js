require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/blogDB',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean),
};

if (!env.jwtSecret) {
  if (env.isProd) {
    throw new Error('JWT_SECRET must be set in production');
  }
  env.jwtSecret = 'dev-only-insecure-secret';
  if (!env.isTest) console.warn('[env] JWT_SECRET not set – using an insecure development secret');
}

module.exports = env;
