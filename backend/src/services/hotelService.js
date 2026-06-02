/**
 * Real Hotel API Service
 * Integrates with third-party hotel search APIs.
 *
 * Supported Providers:
 * - Amadeus Self-Service API (free tier: 2,000 calls/month)
 * - RapidAPI marketplace (Booking.com, Tripadvisor, etc.)
 *
 * To enable: Add API keys to .env and set USE_MOCK_DATA=false
 */

const axios = require('axios');

/**
 * Search hotels via Amadeus API
 * Docs: https://developers.amadeus.com/self-service/category/hotel
 */
async function searchAmadeus(params) {
  const { destination, checkIn, checkOut, maxPrice = 70 } = params;

  if (!process.env.AMADEUS_API_KEY || !process.env.AMADEUS_API_SECRET) {
    throw new Error('Amadeus API credentials not configured. Set AMADEUS_API_KEY and AMADEUS_API_SECRET in .env');
  }

  // Get access token
  const tokenResponse = await axios.post(
    'https://test.api.amadeus.com/v1/security/oauth2/token',
    new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AMADEUS_API_KEY,
      client_secret: process.env.AMADEUS_API_SECRET,
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  const accessToken = tokenResponse.data.access_token;

  // Search hotels by city
  const cityResponse = await axios.get(
    'https://test.api.amadeus.com/v1/reference-data/locations/hotel',
    {
      params: {
        keyword: destination,
        subType: 'HOTEL_GDS',
      },
      headers: { Authorization: `Bearer \${accessToken}` },
    }
  );

  const hotelIds = cityResponse.data.data?.slice(0, 20).map((h) => h.hotelId) || [];

  if (hotelIds.length === 0) {
    return { success: true, source: 'amadeus', hotels: [], total_results: 0 };
  }

  // Get offers for found hotels
  const offersResponse = await axios.get(
    'https://test.api.amadeus.com/v3/shopping/hotel-offers',
    {
      params: {
        hotelIds: hotelIds.join(','),
        checkInDate: checkIn,
        checkOutDate: checkOut,
        currency: 'USD',
        bestRateOnly: true,
      },
      headers: { Authorization: `Bearer \${accessToken}` },
    }
  );

  const offers = offersResponse.data.data || [];

  const hotels = offers
    .map((offer) => {
      const price = parseFloat(offer.offers?.[0]?.price?.total) || 0;
      if (price > maxPrice) return null;

      return {
        id: offer.hotel?.hotelId || `amadeus-\${Math.random().toString(36).slice(2)}`,
        name: offer.hotel?.name || 'Unknown Hotel',
        description: `Hotel in \${destination}`,
        price: Math.round(price),
        currency: 'USD',
        rating: offer.hotel?.rating || 0,
        reviews_count: 0,
        address: offer.hotel?.address?.lines?.join(', ') || destination,
        amenities: [],
        image_url: null,
        distance_to_center: 0,
        hotel_class: offer.hotel?.category || 0,
        total_price: Math.round(price * 100) / 100,
        source: 'amadeus',
      };
    })
    .filter(Boolean);

  return {
    success: true,
    source: 'amadeus',
    destination,
    total_results: hotels.length,
    currency: 'USD',
    hotels,
  };
}

/**
 * Search hotels via RapidAPI (Booking.com integration)
 * Docs: https://rapidapi.com/ntd119/api/booking-com18/
 */
async function searchRapidAPI(params) {
  const { destination, checkIn, checkOut, maxPrice = 70 } = params;

  if (!process.env.RAPIDAPI_KEY) {
    throw new Error('RapidAPI key not configured. Set RAPIDAPI_KEY in .env');
  }

  const options = {
    method: 'GET',
    url: 'https://booking-com18.p.rapidapi.com/hotels/search',
    params: {
      dest: destination,
      checkIn,
      checkOut,
      currency: 'USD',
      priceMin: 1,
      priceMax: maxPrice,
      adults: 1,
      sort: 'PRICE',
    },
    headers: {
      'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      'x-rapidapi-host': 'booking-com18.p.rapidapi.com',
    },
  };

  const response = await axios.request(options);
  const data = response.data?.data?.hotels || [];

  const hotels = data.map((hotel) => ({
    id: hotel.hotel_id?.toString() || `rapid-\${Math.random().toString(36).slice(2)}`,
    name: hotel.name || 'Unknown Hotel',
    description: hotel.description || '',
    price: Math.round(parseFloat(hotel.price) || 0),
    currency: 'USD',
    rating: hotel.rating || 0,
    reviews_count: hotel.reviews_count || 0,
    address: hotel.address || '',
    amenities: hotel.amenities || [],
    image_url: hotel.main_photo || null,
    distance_to_center: hotel.distance_to_center || 0,
    hotel_class: hotel.class || 0,
    total_price: Math.round((parseFloat(hotel.price) || 0) * 100) / 100,
    source: 'rapidapi',
  }));

  return {
    success: true,
    source: 'rapidapi',
    destination,
    total_results: hotels.length,
    currency: 'USD',
    hotels,
  };
}

/**
 * Unified search - tries real APIs, falls back to mock if configured.
 * @param {Object} params
 * @returns {Promise<Object>}
 */
async function searchHotels(params) {
  const errors = [];

  // Try Amadeus first
  try {
    const result = await searchAmadeus(params);
    if (result.hotels.length > 0) return result;
  } catch (err) {
    errors.push(`Amadeus: \${err.message}`);
  }

  // Try RapidAPI as fallback
  try {
    const result = await searchRapidAPI(params);
    if (result.hotels.length > 0) return result;
  } catch (err) {
    errors.push(`RapidAPI: \${err.message}`);
  }

  // If all APIs failed and mock mode is not disabled, return mock data
  if (process.env.USE_MOCK_DATA !== 'false') {
    const mockService = require('./mockHotelService');
    return mockService.searchHotels(params);
  }

  return {
    success: false,
    source: 'none',
    errors,
    hotels: [],
    total_results: 0,
  };
}

module.exports = {
  searchHotels,
  searchAmadeus,
  searchRapidAPI,
};
