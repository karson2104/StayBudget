/**
 * Redirect Route - GET /api/out
 * Handles outgoing affiliate link redirects with click tracking.
 *
 * The frontend should link to /api/out?url={AFFILIATE_URL}&hotelId={ID}
 * instead of linking directly to the affiliate URL. This allows us to:
 * 1. Track clicks for KPI/analytics
 * 2. Keep affiliate links server-side (prevents scraping)
 * 3. Maintain a single redirect entry point
 */

const express = require('express');
const router = express.Router();

// Analytics tracking (fire-and-forget, never blocks redirect)
let analyticsService;
try {
  analyticsService = require('../services/analyticsService');
} catch (e) {
  analyticsService = null;
}

/**
 * GET /api/out?url={encodedUrl}&hotelId={id}&hotelName={name}&price={price}&destination={dest}
 *
 * Logs the click and redirects the user to the affiliate partner URL.
 * Query params:
 *   - url (string, required): The affiliate partner URL (URI encoded)
 *   - hotelId (string): Hotel ID for analytics
 *   - hotelName (string): Hotel name for analytics
 *   - price (number): Price for analytics
 *   - destination (string): Search destination for analytics
 */
router.get('/', (req, res) => {
  const { url, hotelId, hotelName, price, destination } = req.query;

  if (!url) {
    return res.status(400).json({
      success: false,
      error: 'Missing "url" query parameter.',
    });
  }

  // Decode the affiliate URL
  let decodedUrl;
  try {
    decodedUrl = decodeURIComponent(url);
    // Basic URL validation
    new URL(decodedUrl);
  } catch (e) {
    return res.status(400).json({
      success: false,
      error: 'Invalid URL provided.',
    });
  }

  // Track click (fire-and-forget - never blocks the redirect)
  if (analyticsService) {
    analyticsService.logClick({
      hotelId: hotelId || '',
      hotelName: hotelName || 'Unknown',
      price: parseFloat(price) || 0,
      destination: destination || '',
    });
  }

  // Redirect user to the affiliate partner
  res.redirect(302, decodedUrl);
});

module.exports = router;