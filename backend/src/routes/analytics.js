/**
 * Analytics Routes
 * Tracks user interactions for KPI measurement.
 */

const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');

/**
 * POST /api/analytics/click
 * Called by the frontend when a user clicks "View Deal" or "Book Now".
 * Body params:
 *   - hotelId (string): The hotel's ID
 *   - hotelName (string): The hotel's name
 *   - price (number): The price displayed
 *   - destination (string): Search destination
 *   - sessionId (string): Optional browser session identifier
 */
router.post('/click', (req, res) => {
  console.log('Analytics click received:', req.body);
  try {
    const { hotelId, hotelName, price, destination, sessionId } = req.body;

    if (!hotelId) {
      return res.status(400).json({
        success: false,
        error: 'hotelId is required.',
      });
    }

    // Log the click event asynchronously (fire and forget)
    analyticsService.logClick({
      hotelId,
      hotelName: hotelName || 'Unknown',
      price: parseFloat(price) || 0,
      destination: destination || '',
      sessionId: sessionId || '',
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Click tracking error:', error.message);
    // Don't fail the request - tracking errors shouldn't break the UI
    res.json({ success: true });
  }
});


module.exports = router;
