import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../config'
import { trackHotelClick, getSessionId } from '../utils/analytics'

function HomePage() {
  const [hotels, setHotels] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [search, setSearch] = useState({
    destination: 'Paris',
    checkIn: '',
    checkOut: '',
    guests: 1
  })
  const [sortBy, setSortBy] = useState('price')

  const fetchHotels = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const queryParams = new URLSearchParams({
        destination: search.destination,
        guests: search.guests,
        sortBy: sortBy,
        sessionId: getSessionId()
      })
      
      if (search.checkIn) queryParams.append('checkIn', search.checkIn)
      if (search.checkOut) queryParams.append('checkOut', search.checkOut)
      
      const response = await fetch(`${API_BASE_URL}/search?${queryParams.toString()}`)
      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || 'Failed to fetch hotels')
      }
      const data = await response.json()
      if (data.success) {
        setHotels(data.hotels)
      } else {
        throw new Error(data.error || 'Failed to fetch hotels')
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
  }, [sortBy])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchHotels()
  }

  const handleViewDeal = (hotel, e) => {
    e.stopPropagation() // Prevent triggering the card click
    trackHotelClick(hotel, search.destination)
    window.open(`/redirect?hotelName=${encodeURIComponent(hotel.name)}`, '_blank')
  }

  const openDetails = (hotel) => {
    setSelectedHotel(hotel)
  }

  const closeDetails = () => {
    setSelectedHotel(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600 tracking-tight">StayBudget</h1>
          <nav className="space-x-6 text-sm font-medium hidden md:flex">
            <a href="#" className="hover:text-blue-600">Home</a>
            <a href="#" className="hover:text-blue-600">About</a>
            <a href="#" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Sign In</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white py-10 md:py-16 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
            Find the <span className="text-blue-600">lowest-priced</span> hotels worldwide.
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto font-light">
            Exclusively budget accommodations. Save time and money by skipping the luxury.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-5xl mx-auto bg-white p-2 rounded-2xl shadow-2xl border border-gray-200 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex flex-col items-start p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <label className="text-[10px] font-black uppercase text-blue-600 mb-1">Destination</label>
              <input 
                type="text" 
                placeholder="Where are you going?" 
                className="w-full bg-transparent outline-none text-gray-800 font-bold placeholder:font-normal"
                value={search.destination}
                onChange={(e) => setSearch({...search, destination: e.target.value})}
                required
              />
            </div>
            
            <div className="border-r border-gray-100 hidden md:block my-2"></div>
            
            <div className="flex-1 flex flex-col items-start p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <label className="text-[10px] font-black uppercase text-blue-600 mb-1">Check-in</label>
              <input 
                type="date" 
                className="w-full bg-transparent outline-none text-gray-800 font-semibold"
                value={search.checkIn}
                onChange={(e) => setSearch({...search, checkIn: e.target.value})}
              />
            </div>

            <div className="border-r border-gray-100 hidden md:block my-2"></div>

            <div className="flex-1 flex flex-col items-start p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <label className="text-[10px] font-black uppercase text-blue-600 mb-1">Check-out</label>
              <input 
                type="date" 
                className="w-full bg-transparent outline-none text-gray-800 font-semibold"
                value={search.checkOut}
                onChange={(e) => setSearch({...search, checkOut: e.target.value})}
              />
            </div>
            
            <div className="border-r border-gray-100 hidden md:block my-2"></div>
            
            <div className="w-full md:w-32 flex flex-col items-start p-3 hover:bg-gray-50 rounded-xl transition-colors">
              <label className="text-[10px] font-black uppercase text-blue-600 mb-1">Guests</label>
              <input 
                type="number" 
                min="1" 
                className="w-full bg-transparent outline-none text-gray-800 font-bold"
                value={search.guests}
                onChange={(e) => setSearch({...search, guests: parseInt(e.target.value) || 1})}
              />
            </div>
            
            <button 
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest text-sm hover:bg-blue-700 transition-all active:scale-95 disabled:bg-blue-300 flex items-center justify-center min-w-[140px] shadow-lg shadow-blue-200"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Find Deal'}
            </button>
          </form>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              {isLoading ? 'Hunting for bargains...' : `Deals in ${search.destination}`}
            </h3>
            {!isLoading && <p className="text-gray-500 font-medium">{hotels.length} budget properties found</p>}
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
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-r-lg mb-10 shadow-sm flex items-center gap-4">
            <div className="bg-red-500 text-white rounded-full p-1">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div>
              <p className="font-black text-xs uppercase tracking-widest">Search Failed</p>
              <p className="text-sm font-medium">{error}</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-[400px] shadow-sm border border-gray-100 overflow-hidden">
                <div className="h-48 bg-gray-100 animate-pulse"></div>
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-gray-100 rounded w-1/3 animate-pulse"></div>
                  <div className="h-6 bg-gray-100 rounded w-3/4 animate-pulse"></div>
                  <div className="h-10 bg-gray-100 rounded w-full animate-pulse"></div>
                  <div className="flex justify-between pt-4">
                    <div className="h-8 bg-gray-100 rounded w-1/4 animate-pulse"></div>
                    <div className="h-8 bg-gray-100 rounded w-1/3 animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : hotels.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {hotels.map((hotel) => (
              <div 
                key={hotel.id} 
                onClick={() => openDetails(hotel)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={hotel.image_url || `https://images.unsplash.com/photo-1555854817-5b2260d50c47?q=80&w=400&h=300&auto=format&fit=crop`} 
                    alt={hotel.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {hotel.hotel_class > 0 && (
                      <span className="bg-white/90 backdrop-blur-sm text-gray-900 text-[10px] font-black px-2 py-1 rounded shadow-sm">
                        {hotel.hotel_class}★
                      </span>
                    )}
                    <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded shadow-lg shadow-blue-200">
                      CHEAPEST
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-gray-900/80 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded">
                    {hotel.rating} / 5.0
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-[10px] text-blue-600 font-black mb-1 uppercase tracking-widest truncate">{hotel.address}</p>
                  <h4 className="text-lg font-black mb-2 text-gray-900 leading-tight h-14 line-clamp-2">{hotel.name}</h4>
                  
                  <div className="flex flex-wrap gap-1 mb-6 h-10 overflow-hidden">
                    {hotel.amenities.slice(0, 3).map((amenity, i) => (
                      <span key={i} className="text-[9px] bg-gray-100 text-gray-500 font-bold px-2 py-1 rounded-full uppercase">
                        {amenity}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase leading-none mb-1">Price from</p>
                      <span className="text-2xl font-black text-gray-900">${hotel.price}</span>
                      <span className="text-[10px] text-gray-400 font-bold ml-1">/night</span>
                    </div>
                    <button 
                      onClick={(e) => handleViewDeal(hotel, e)}
                      className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-tighter hover:bg-blue-600 transition-colors shadow-md"
                    >
                      View Deal
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !isLoading && (
          <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200 shadow-inner">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">No budget deals found</h3>
            <p className="mt-2 text-gray-500 font-medium">We couldn't find anything under $70 in {search.destination}.</p>
            <button 
              onClick={() => setSearch({...search, destination: 'London'})}
              className="mt-8 text-blue-600 font-black text-xs uppercase tracking-widest hover:underline"
            >
              Try "London" instead?
            </button>
          </div>
        )}
      </main>

      {/* Hotel Details Modal */}
      {selectedHotel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={closeDetails}></div>
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
            <button 
              onClick={closeDetails}
              className="absolute top-4 right-4 z-10 bg-white/90 rounded-full p-2 hover:bg-white transition-colors shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="md:w-1/2 h-64 md:h-auto relative">
              <img 
                src={selectedHotel.image_url || `https://images.unsplash.com/photo-1555854817-5b2260d50c47?q=80&w=400&h=300&auto=format&fit=crop`} 
                alt={selectedHotel.name} 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 flex gap-2">
                 <span className="bg-blue-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg shadow-lg">
                  BEST VALUE
                </span>
              </div>
            </div>
            
            <div className="p-8 md:w-1/2 overflow-y-auto">
              <p className="text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{selectedHotel.address}</p>
              <h2 className="text-3xl font-black text-gray-900 leading-none mb-4">{selectedHotel.name}</h2>
              
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded">
                  {selectedHotel.rating} / 5.0
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{selectedHotel.reviews_count} Reviews</p>
              </div>
              
              <div className="mb-8">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Description</p>
                <p className="text-sm text-gray-600 leading-relaxed font-medium">
                  {selectedHotel.description}
                </p>
              </div>
              
              <div className="mb-8">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Amenities</p>
                <div className="flex flex-wrap gap-2">
                  {selectedHotel.amenities.map((amenity, i) => (
                    <span key={i} className="text-[10px] bg-gray-100 text-gray-700 font-black px-3 py-1.5 rounded-lg uppercase">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="mt-auto pt-6 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase leading-none mb-1">Total Stay from</p>
                  <span className="text-3xl font-black text-gray-900">${selectedHotel.price}</span>
                </div>
                <button 
                  onClick={(e) => handleViewDeal(selectedHotel, e)}
                  className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-xl shadow-blue-100"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4 py-16 border-t border-gray-100">
        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-8 text-center">Top Budget Destinations</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { city: 'Bangkok', slug: 'bangkok', img: 'https://images.unsplash.com/photo-1504609770332-e29fb7267a4d?q=80&w=300&h=200&auto=format&fit=crop' },
            { city: 'Berlin', slug: 'berlin', img: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?q=80&w=300&h=200&auto=format&fit=crop' },
            { city: 'London', slug: 'london', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=300&h=200&auto=format&fit=crop' },
            { city: 'Bali', slug: 'bali', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=300&h=200&auto=format&fit=crop' },
          ].map((dest) => (
            <Link 
              key={dest.slug} 
              to={`/destinations/${dest.slug}`}
              className="group relative h-40 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
            >
              <img src={dest.img} alt={dest.city} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <span className="text-white font-black text-xl uppercase tracking-widest">{dest.city}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-16 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-xs">$</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tighter">StayBudget</h1>
          </div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] mb-10">Real deals for real travelers</p>
          <div className="flex justify-center gap-12 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
