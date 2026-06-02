import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import RedirectPage from './pages/RedirectPage'
import DestinationPage from './pages/DestinationPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/redirect" element={<RedirectPage />} />
        <Route path="/destinations/:city" element={<DestinationPage />} />
      </Routes>
    </Router>
  )
}

export default App
