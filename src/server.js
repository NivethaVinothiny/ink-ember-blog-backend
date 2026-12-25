const mongoose = require('mongoose');
const env = require('./config/env');
const app = require('./app');

async function start() {
  // Ops helper (off by default): print this host's public egress IP so it can be added to an Atlas IP allow-list.
  if (process.env.LOG_EGRESS_IP === '1') {
    try {
      const r = await fetch('https://api.ipify.org', { signal: AbortSignal.timeout(5000) });
      console.log(`[ops] egress ip: ${(await r.text()).trim()}`);
    } catch (e) {
      console.log(`[ops] could not determine egress ip: ${e.message}`);
    }
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
  // Optional, idempotent bootstrap (categories, admin from ADMIN_* env vars, demo articles). Enable with SEED_ON_START=1.
  if (process.env.SEED_ON_START === '1') {
    // Sample content must never stop the API from coming up.
    await require('./seed').seed({ demo: process.env.SEED_DEMO === '1' }).catch((e) => console.error('Seed failed (continuing):', e.message));
  }
  const server = app.listen(env.port, () => console.log(`API listening on port ${env.port}`));

  const shutdown = () => server.close(() => mongoose.connection.close().then(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
