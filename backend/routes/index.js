const express = require('express');
const router = express.Router();

// Import route modules
const matchRoutes = require('./match');
const brandRoutes = require('./brands');
const productRoutes = require('./products');
const shadeRoutes = require('./shades');

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
router.use('/api/match', matchRoutes);
router.use('/api/brands', brandRoutes);
router.use('/api/products', productRoutes);
router.use('/api/shades', shadeRoutes);

// 404 handler for API routes
router.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

module.exports = router;