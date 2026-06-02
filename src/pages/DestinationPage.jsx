import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { API_BASE_URL } from '../config'
import { trackHotelClick, getSessionId } from '../utils/analytics'

const destinationData = {
  'bangkok': {
    name: 'Bangkok',
    title: 'Bangkok on a Budget: Street Food & Hidden Gems',
    description: 'The street food capital of the world, Bangkok offers incredible value with cheap hostels and affordable public transport. Explore golden temples and vibrant markets without breaking the bank.',
    image: 'https://images.unsplash.com/photo-1504609770332-e29fb7267a4d?q=80&w=1200&h=400&auto=format&fit=crop'
  },
  'berlin': {
    name: 'Berlin',
    title: 'Affordable Berlin: History, Art and Nightlife',
    description: 'Famous for its history and nightlife, Berlin remains surprisingly affordable for a major European capital, especially for those who love parks and free galleries.',
    image: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?q=80&w=1200&h=400&auto=format&fit=crop'
  },
  'london': {
    name: 'London',
    title: 'London for Less: Free Museums & Budget Stays',
    description: 'While generally expensive, London has a wealth of free museums and parks. Finding a budget stay in the right zone makes it accessible for everyone.',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&h=400&auto=format&fit=crop'
  },
  'bali': {
    name: 'Bali',
    title: 'Bali Budget Paradise: Villas & Local Living',
    description: 'A paradise for digital nomads, Bali offers luxury-feeling villas at hostel prices in many areas, along with cheap, delicious local food and stunning natural beauty.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1200&h=400&auto=format&fit=crop'
  }
}

function DestinationPage() {
  const { city } = useParams()
  const data = destinationData[city.toLowerCase()]
  
  const [hotels, setHotels] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [sortBy, setSortBy] = useState('price')

  const fetchHotels = async () => {
    if (!data) return
    setIsLoading(true)
    setError(null)
    try {
      const queryParams = new URLSearchParams({
        destination: data.name,
        guests: 1,
        sortBy: sortBy,
        sessionId: getSessionId()
      })
      
      const response = await fetch(`${API_BASE_URL}/search?${queryParams.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch hotels')
      }
      const result = await response.json()
      if (result.success) {
        setHotels(result.hotels)
      } else {
        throw new Error(result.error || 'Failed to fetch hotels')
      }
    } catch (err) {
      setError(err.message)
      setHotels([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchHotels()
    if (data) {
      document.title = `${data.title} | StayBudget`
    }
    return () => {
      document.title = 'StayBudget - Lowest Priced Hotels Worldwide'
    }
  }, [city, sortBy])

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Destination not found</h2>
          <Link to="/" className="text-blue-600 hover:underline">Go back home</Link>
        </div>
      </div>
    )
  }

  const handleViewDeal = (hotel, e) => {
    e.stopPropagation()
    trackHotelClick(hotel, data.name)
    window.open(`/redirect?hotelName=${encodeURIComponent(hotel.name)}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tight">StayBudget</Link>
          <nav className="space-x-6 text-sm font-medium hidden md:flex">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <a href="#" className="hover:text-blue-600">About</a>
            <a href="#" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Sign In</a>
          </nav>
        </div>
      </header>

      {/* Hero Content */}
      <section className="bg-white border-b border-gray-100">
        <div className="relative h-[300px] md:h-[400px] overflow-hidden">
          <img src={data.image} alt={data.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="max-w-3xl text-center text-white">
              <h1 className="text-4xl md:text-6xl font-black mb-4 drop-shadow-lg">{data.title}</h1>
              <p className="text-lg md:text-xl font-medium drop-shadow-md">{data.description}</p>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              Best Budget Deals in {data.name}
            </h3>
            {!isLoading && <p className="text-gray-500 font-medium">{hotels.length} properties found</p>}
          </div>
          
          <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter ml-2">Sort by</span>
            <select 
              className="bg-transparent text-sm font-bold text-gray-700 outline-none cursor-pointer pr-4"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="price">Price: Low to High</option>
              <option value="rating">Top Rated First</option>
              <option value="distance">Nearest to Center</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-8">{error}</div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white rounded-2xl h-[350px] animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {hotels.map((hotel) => (
              <div 
                key={hotel.id} 
                onClick={() => setSelectedHotel(hotel)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={hotel.image_url} alt={hotel.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded shadow-lg">CHEAPEST</div>
                  <div className="absolute bottom-3 right-3 bg-gray-900/80 text-white text-[10px] font-black px-2 py-1 rounded">{hotel.rating} / 5.0</div>
                </div>
                <div className="p-5">
                  <h4 className="text-lg font-black mb-2 line-clamp-2 h-14">{hotel.name}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mb-4 truncate">{hotel.address}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div>
                      <span className="text-2xl font-black text-gray-900">${hotel.price}</span>
                      <span className="text-[10px] text-gray-400 font-bold ml-1">/night</span>
                    </div>
                    <button 
                      onClick={(e) => handleViewDeal(hotel, e)}
                      className="bg-gray-900 text-white px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-blue-600 transition-colors"
                    >
                      View Deal
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Hotel Details Modal (Reused simplified version) */}
      {selectedHotel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setSelectedHotel(null)}></div>
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
            <div className="md:w-1/2 h-64 md:h-auto">
              <img src={selectedHotel.image_url} alt={selectedHotel.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-8 md:w-1/2 overflow-y-auto">
              <h2 className="text-3xl font-black text-gray-900 mb-4">{selectedHotel.name}</h2>
              <p className="text-sm text-gray-600 mb-6">{selectedHotel.description}</p>
              <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-100">
                <span className="text-3xl font-black text-gray-900">${selectedHotel.price}</span>
                <button onClick={(e) => handleViewDeal(selectedHotel, e)} className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase shadow-xl shadow-blue-100">Book Now</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">StayBudget - {data.name} Travel Deals</p>
          <div className="flex justify-center gap-8 text-[10px] font-black text-gray-400 uppercase">
             <Link to="/" className="hover:text-blue-600">Home</Link>
             <a href="#" className="hover:text-blue-600">Privacy</a>
             <a href="#" className="hover:text-blue-600">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default DestinationPage
