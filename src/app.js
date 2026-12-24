const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const env = require('./config/env');
const { errorHandler, notFound } = require('./middleware');
const { HttpError } = require('./utils/http');

const app = express();
app.set('trust proxy', 1); // behind Render/Netlify proxies

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, cb) {
      // allow same-origin / curl (no Origin header) and the configured frontends
      if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
      cb(new HttpError(403, 'Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  })
);
app.use(express.json({ limit: '1mb' }));

const limiter = (windowMs, max) => rateLimit({ windowMs, limit: max, standardHeaders: true, legacyHeaders: false, skip: () => env.isTest, message: { message: 'Too many requests, please try again later.' } });
app.use('/api', limiter(15 * 60 * 1000, 600));

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({ status: 'ok', database: states[mongoose.connection.readyState] || 'unknown', time: new Date().toISOString() });
});

app.use('/api/auth', limiter(15 * 60 * 1000, 30), require('./routes/auth'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/uploads', require('./routes/uploads'));
app.use('/api/authors', require('./routes/authors'));
app.use('/api/contact', limiter(60 * 60 * 1000, 10), require('./routes/contact'));
app.use('/api/admin', require('./routes/admin'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
