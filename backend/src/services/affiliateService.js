/**
 * Affiliate Link Service
 * Generates trackable affiliate URLs for travel partner sites.
 *
 * Supported Partners:
 * - Booking.com (via Booking.com Affiliate Partner Program)
 * - Agoda (via Agoda Partner Network)
 * - Expedia (via Expedia Partner Solutions)
 *
 * Configure via .env file:
 *   BOOKING_COM_AFFILIATE_ID=123456
 *   AGODA_AFFILIATE_ID=123456
 *   EXPEDIA_AFFILIATE_ID=123456
 */

/**
 * Get affiliate ID for a partner from environment.
 * @param {string} partner - Partner name ('booking', 'agoda', 'expedia')
 * @returns {string} Affiliate ID or default placeholder
 */
function getAffiliateId(partner) {
  const ids = {
    booking: process.env.BOOKING_COM_AFFILIATE_ID || 'STAYBUDGET_DEMO',
    agoda: process.env.AGODA_AFFILIATE_ID || 'STAYBUDGET_DEMO',
    expedia: process.env.EXPEDIA_AFFILIATE_ID || 'STAYBUDGET_DEMO',
  };
  return ids[partner] || 'STAYBUDGET_DEMO';
}

/**
 * Generate a Booking.com affiliate link.
 * Structure: https://www.booking.com/hotel/{country}/{slug}.html?aid={AFFILIATE_ID}&label={LABEL}&checkin={DATE}&checkout={DATE}
 *
 * @param {Object} params
 * @param {string} params.hotelName - Hotel name for slug generation
 * @param {string} params.destination - City/location
 * @param {number} params.price - Price for tracking
 * @param {string} params.checkIn - Check-in date YYYY-MM-DD
 * @param {string} params.checkOut - Check-out date YYYY-MM-DD
 * @param {string} params.hotelId - Hotel ID
 * @returns {string} Affiliate URL
 */
function getBookingUrl(params) {
  const aid = getAffiliateId('booking');
  const { hotelName, destination, price, checkIn, checkOut, hotelId } = params;

  // Create a search-friendly slug from the hotel name
  const slug = (hotelName || 'hotel')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const dest = encodeURIComponent(destination || '');
  const label = `staybudget-${dest}-${Math.round(price || 0)}`;

  const url = new URL(`https://www.booking.com/hotel/us/${slug}.html`);
  url.searchParams.set('aid', aid);
  url.searchParams.set('label', label);
  if (checkIn) url.searchParams.set('checkin', checkIn);
  if (checkOut) url.searchParams.set('checkout', checkOut);
  if (hotelId) url.searchParams.set('hotel_id', hotelId);

  return url.toString();
}

/**
 * Generate an Agoda affiliate link.
 * Structure: https://www.agoda.com/search?city={CITY}&aid={AFFILIATE_ID}&cid={CID}
 *
 * @param {Object} params
 * @returns {string} Affiliate URL
 */
function getAgodaUrl(params) {
  const aid = getAffiliateId('agoda');
  const { destination, checkIn, checkOut } = params;

  const url = new URL('https://www.agoda.com/search');
  url.searchParams.set('city', destination || '');
  url.searchParams.set('aid', aid);
  url.searchParams.set('cid', '1848328'); // Default cid
  if (checkIn) url.searchParams.set('checkIn', checkIn);
  if (checkOut) url.searchParams.set('checkOut', checkOut);

  return url.toString();
}

/**
 * Generate an Expedia affiliate link.
 * Structure: https://www.expedia.com/hotels/search?destination={CITY}&affiliateId={AFFILIATE_ID}
 *
 * @param {Object} params
 * @returns {string} Affiliate URL
 */
function getExpediaUrl(params) {
  const aid = getAffiliateId('expedia');
  const { destination, checkIn, checkOut } = params;

  const url = new URL('https://www.expedia.com/hotels/search');
  url.searchParams.set('destination', destination || '');
  url.searchParams.set('affiliateId', aid);
  if (checkIn) url.searchParams.set('checkIn', checkIn);
  if (checkOut) url.searchParams.set('checkOut', checkOut);

  return url.toString();
}

/**
 * Get the best affiliate URL for a hotel.
 * Tries partners in order: Booking.com > Agoda > Expedia.
 *
 * @param {Object} hotel - Hotel object with name, destination, price
 * @param {Object} options - Search options (checkIn, checkOut)
 * @returns {Object} { url, partner }
 */
function getAffiliateUrl(hotel, options = {}) {
  const params = {
    hotelName: hotel.name,
    destination: options.destination || hotel.address || '',
    price: hotel.price || 0,
    checkIn: options.checkIn,
    checkOut: options.checkOut,
    hotelId: hotel.id,
  };

  // Prefer Booking.com (best conversion rates for budget hotels)
  return {
    url: getBookingUrl(params),
    partner: 'booking.com',
  };
}

module.exports = {
  getAffiliateUrl,
  getBookingUrl,
  getAgodaUrl,
  getExpediaUrl,
};