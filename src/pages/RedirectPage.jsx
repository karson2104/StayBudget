import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

function RedirectPage() {
  const [searchParams] = useSearchParams()
  const [dots, setDots] = useState('')
  const hotelName = searchParams.get('hotelName') || 'your hotel'

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'))
    }, 500)

    const timer = setTimeout(() => {
      // Simulate redirecting to a partner site
      window.location.href = 'https://www.booking.com/searchresults.html?ss=' + encodeURIComponent(hotelName)
    }, 3000)

    return () => {
      clearInterval(interval)
      clearTimeout(timer)
    }
  }, [hotelName])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans text-center">
      <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        <div className="mb-8 flex justify-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center animate-bounce shadow-lg shadow-blue-200">
            <span className="text-white font-black text-2xl">$</span>
          </div>
        </div>
        
        <h2 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">
          Finding the Best Price
        </h2>
        
        <div className="space-y-4">
          <p className="text-gray-500 font-medium leading-relaxed">
            Please wait while we redirect you to our partner for <span className="text-blue-600 font-black">{hotelName}</span>.
          </p>
          
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full animate-[progress_3s_ease-in-out]"></div>
            </div>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] h-4">
              Redirecting{dots}
            </p>
          </div>
          
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-8">
            StayBudget &times; Trusted Partner
          </p>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}} />
    </div>
  )
}

export default RedirectPage
