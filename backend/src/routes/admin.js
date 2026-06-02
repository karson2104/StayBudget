/**
 * Admin Routes
 * Internal endpoints for monitoring KPIs and system health.
 */

const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');

/**
 * GET /api/admin/kpis
 * Returns current KPI stats: search volume, CTR, top destinations, recent activity.
 * This is a lightweight aggregation query designed for admin dashboards.
 */
router.get('/kpis', async (req, res) => {
  try {
    const kpis = await analyticsService.getKPIs();
    res.json({
      success: true,
      ...kpis,
    });
  } catch (error) {
    console.error('KPI fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch KPIs.',
    });
  }
});

module.exports = router;
