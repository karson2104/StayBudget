import { API_BASE_URL } from '../config';

// Utility to handle frontend analytics tracking
export const getSessionId = () => {
  try {
    let sessionId = localStorage.getItem('staybudget_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
      localStorage.setItem('staybudget_session_id', sessionId);
    }
    return sessionId;
  } catch (e) {
    return 'sess_fallback_' + Date.now();
  }
};

export const trackHotelClick = (hotel, destination) => {
  const payload = {
    hotelId: hotel.id,
    hotelName: hotel.name,
    price: hotel.price,
    destination: destination,
    sessionId: getSessionId()
  };

  // Use sendBeacon if available for better reliability on redirect/unload
  if (navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    navigator.sendBeacon(`${API_BASE_URL}/analytics/click`, blob);
  } else {
    // Fallback to fetch with keepalive
    fetch(`${API_BASE_URL}/analytics/click`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(err => {
      // Silently fail analytics calls to not disrupt user experience
      console.error('Analytics tracking failed:', err);
    });
  }
};
