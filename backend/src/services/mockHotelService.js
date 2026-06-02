/**
 * Mock Hotel Service
 * Provides realistic low-price hotel data when real API keys are not available.
 * All prices are under $70/night to match StayBudget's budget focus.
 */

const mockHotels = require('../../data/mockHotels.json');
const affiliateService = require('./affiliateService');

/**
 * Search for budget hotels using mock data.
 * @param {Object} params - Search parameters
 * @param {string} params.destination - City or location name
 * @param {string} params.checkIn - Check-in date (YYYY-MM-DD)
 * @param {string} params.checkOut - Check-out date (YYYY-MM-DD)
 * @param {number} params.maxPrice - Maximum price per night (default: 70)
 * @param {number} params.minRating - Minimum rating filter (optional)
 * @param {string} params.sortBy - Sort field: 'price', 'rating', 'distance' (default: 'price')
 * @returns {Object} Search results
 */
function searchHotels(params = {}) {
  const {
    destination = 'any',
    checkIn,
    checkOut,
    maxPrice = 70,
    minRating,
    sortBy = 'price',
  } = params;

  // Filter by max price (budget focus)
  let results = mockHotels.filter((hotel) => hotel.price <= maxPrice);

  // Filter by minimum rating if specified
  if (minRating) {
    results = results.filter((hotel) => hotel.rating >= minRating);
  }

  // Sort results
  const sortOptions = {
    price: (a, b) => a.price - b.price,
    rating: (a, b) => b.rating - a.rating,
    distance: (a, b) => a.distance_to_center - b.distance_to_center,
  };

  const sorter = sortOptions[sortBy] || sortOptions.price;
  results.sort(sorter);

  // Calculate nights if dates provided
  let nights = 1;
  if (checkIn && checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffMs = end - start;
    nights = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  }

  const searchOptions = { destination, checkIn, checkOut };

  return {
    success: true,
    source: 'mock',
    destination: destination || 'any',
    check_in: checkIn || null,
    check_out: checkOut || null,
    nights,
    total_results: results.length,
    currency: 'USD',
    hotels: results.map((hotel) => {
      const affiliate = affiliateService.getAffiliateUrl(hotel, searchOptions);
      return {
        ...hotel,
        total_price: Math.round(hotel.price * nights * 100) / 100,
        affiliate_url: affiliate.url,
        affiliate_partner: affiliate.partner,
      };
    }),
  };
}

/**
 * Get details for a specific hotel by ID.
 * @param {string} hotelId
 * @param {Object} searchOptions - Optional search context for affiliate links
 * @returns {Object|null}
 */
function getHotelById(hotelId, searchOptions = {}) {
  const hotel = mockHotels.find((h) => h.id === hotelId);
  if (!hotel) return null;

  const affiliate = affiliateService.getAffiliateUrl(hotel, searchOptions);
  return {
    ...hotel,
    affiliate_url: affiliate.url,
    affiliate_partner: affiliate.partner,
  };
}

module.exports = {
  searchHotels,
  getHotelById,
};