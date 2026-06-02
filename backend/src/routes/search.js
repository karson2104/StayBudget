/**
 * Search Route - GET /api/search
 * Searches for budget hotels across multiple providers.
 */

const express = require('express');
const router = express.Router();

// Analytics tracking (fire-and-forget, never blocks)
let analyticsService;
try {
  analyticsService = require('../services/analyticsService');
} catch (e) {
  // Analytics service unavailable - tracking disabled
  analyticsService = null;
}

/**
 * GET /api/search
 * Query params:
 *   - destination (string): City or location
 *   - checkIn (string): YYYY-MM-DD
 *   - checkOut (string): YYYY-MM-DD
 *   - maxPrice (number): Max price per night (default: 70)
 *   - minRating (number): Minimum rating filter (0-5)
 *   - sortBy (string): 'price' | 'rating' | 'distance'
 *   - source (string): 'auto' | 'mock' | 'amadeus' | 'rapidapi'
 */
router.get('/', async (req, res) => {
  try {
    const {
      destination = 'New York',
      checkIn,
      checkOut,
      maxPrice = 70,
      minRating,
      sortBy = 'price',
      source = 'auto',
      sessionId,
    } = req.query;

    // Validate maxPrice
    const maxPriceNum = parseFloat(maxPrice);
    if (isNaN(maxPriceNum) || maxPriceNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid maxPrice. Must be a positive number.',
      });
    }

    // Validate dates if provided
    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid date format. Use YYYY-MM-DD.',
        });
      }
      if (end <= start) {
        return res.status(400).json({
          success: false,
          error: 'Check-out must be after check-in.',
        });
      }
    }

    // Build search params
    const searchParams = {
      destination,
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      maxPrice: maxPriceNum,
      minRating: minRating ? parseFloat(minRating) : undefined,
      sortBy,
    };

    let result;

    if (source === 'mock') {
      // Force mock data
      const mockService = require('../services/mockHotelService');
      result = mockService.searchHotels(searchParams);
    } else if (source === 'amadeus') {
      const hotelService = require('../services/hotelService');
      result = await hotelService.searchAmadeus(searchParams);
    } else if (source === 'rapidapi') {
      const hotelService = require('../services/hotelService');
      result = await hotelService.searchRapidAPI(searchParams);
    } else {
      // Auto: try real APIs, fall back to mock
      const hotelService = require('../services/hotelService');
      result = await hotelService.searchHotels(searchParams);
    }

    // Track search event (fire-and-forget, never blocks the response)
    if (analyticsService) {
      analyticsService.logSearch({
        destination,
        maxPrice: maxPriceNum,
        resultsCount: result.total_results || 0,
        sessionId,
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Search error:', error.message);
    console.error('Search error stack:', error.stack);
    res.status(500).json({
      success: false,
      error: 'Internal server error. Please try again later.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

/**
 * GET /api/search/:id
 * Get details for a specific hotel by ID.
 */
router.get('/:id', (req, res) => {
  const mockService = require('../services/mockHotelService');
  const hotel = mockService.getHotelById(req.params.id);

  if (!hotel) {
    return res.status(404).json({
      success: false,
      error: 'Hotel not found.',
    });
  }

  res.json({
    success: true,
    hotel,
  });
});

module.exports = router;
