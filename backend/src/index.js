/**
 * StayBudget Backend - Express API Server
 *
 * A lightweight Node.js/Express backend that provides a hotel search API
 * for budget-friendly accommodations. Supports multiple data sources
 * including mock data (default), Amadeus API, and RapidAPI.
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const searchRoutes = require('./routes/search');
const analyticsRoutes = require('./routes/analytics');
const adminRoutes = require('./routes/admin');
const redirectRoutes = require('./routes/redirect');

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const IS_PROD = process.env.NODE_ENV === 'production';

// --- Middleware ---

// CORS: Allow frontend to access the API
const allowedOrigins = [
  FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:4173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, server-to-server)
      if (!origin) return callback(null, true);
      
      // Allow specific origins
      if (allowedOrigins.includes(origin)) return callback(null, true);
      
      // Allow sandbox preview URLs
      if (/^https?:\/\/.*-.*\..*sandbox/i.test(origin)) return callback(null, true);
      
      // Allow all in development (if explicitly not production)
      if (!IS_PROD) return callback(null, true);
      
      callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies
app.use(express.json());

// Request logging in development
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

// --- Routes ---

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    name: 'StayBudget API',
    version: '1.0.0',
    source: process.env.USE_MOCK_DATA === 'true' ? 'mock' : 'live-apis',
    timestamp: new Date().toISOString(),
  });
});

// Hotel search endpoint
app.use('/api/search', searchRoutes);

// Analytics endpoints
app.use('/api/analytics', analyticsRoutes);

// Admin endpoints
app.use('/api/admin', adminRoutes);

// Affiliate redirect endpoint
app.use('/api/out', redirectRoutes);

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'StayBudget API',
    version: '1.2.0',
    endpoints: {
      health: 'GET /api/health',
      search: 'GET /api/search?destination=City&maxPrice=70&sortBy=price',
      hotelDetail: 'GET /api/search/:id',
      trackClick: 'POST /api/analytics/click',
      kpis: 'GET /api/admin/kpis',
      redirect: 'GET /api/out?url={encodedAffiliateUrl}&hotelId={id}',
    },
    docs: 'See README.md for full documentation',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.url} not found`,
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

// --- Start Server ---
// Bind to 0.0.0.0 so the service is accessible from outside
app.listen(PORT, '0.0.0.0', () => {
  console.log(
    '\n' +
    '╔══════════════════════════════════════════════╗\n' +
    '║          StayBudget API Server               ║\n' +
    '╠══════════════════════════════════════════════╣\n' +
    '║  Port:     ' + String(PORT).padEnd(34) + '║\n' +
    '║  Mode:     ' + (process.env.USE_MOCK_DATA === 'true' ? 'MOCK DATA' : 'LIVE APIs').padEnd(34) + '║\n' +
    '║  Frontend: ' + String(FRONTEND_URL).padEnd(34) + '║\n' +
    '║  Health:   http://0.0.0.0:' + PORT + '/api/health' + ' '.repeat(16 - String(PORT).length) + '║\n' +
    '╚══════════════════════════════════════════════╝\n'
  );
});
