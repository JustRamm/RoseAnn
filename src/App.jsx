import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import Home from './pages/Home';
import Bespoke from './pages/Bespoke';
import Collections from './pages/Collections';
import Heritage from './pages/Heritage';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import './App.css';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <Router>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      
      {!showSplash && (
        <div className="app-container animate-fade">
          <Navbar isLoggedIn={isLoggedIn} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/bespoke" element={<Bespoke />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/heritage" element={<Heritage />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/auth" element={<Auth onLogin={() => setIsLoggedIn(true)} />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
      )}
    </Router>
  );
}

export default App;
