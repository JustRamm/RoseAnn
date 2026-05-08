import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import Home from './pages/Home';
import Bespoke from './pages/Bespoke';
import Collections from './pages/Collections';
import Heritage from './pages/Heritage';
import Showroom from './pages/Showroom';
import Wishlist from './pages/Wishlist';
import './App.css';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <Router>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      
      {!showSplash && (
        <div className="app-container animate-fade">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/bespoke" element={<Bespoke />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/heritage" element={<Heritage />} />
            <Route path="/showroom" element={<Showroom />} />
            <Route path="/wishlist" element={<Wishlist />} />
        </Routes>
        </div>
      )}
    </Router>
  );
}

export default App;
