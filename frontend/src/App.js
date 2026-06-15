import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider as CustomAuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Home from './pages/Home';
import Lemonades from './pages/Lemonades';
import Snacks from './pages/Snacks';
import CartPage from './pages/CartPage';
import ReviewsPage from './pages/ReviewsPage';
import Profile from './pages/Profile';
import Tracking from './pages/Tracking';
import Admin from './pages/Admin';
import Login from './pages/Login';      
import Register from './pages/Register';  
import './index.css';

export default function App() {
  return (
    <CustomAuthProvider>
      <CartProvider>
        <Router>
          <div className="app-container">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/lemonades" element={<Lemonades />} />
                <Route path="/snacks" element={<Snacks />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/tracking" element={<Tracking />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/login" element={<Login />} />      
                <Route path="/register" element={<Register />} /> 
              </Routes>
            </main>
          </div>
        </Router>
      </CartProvider>
    </CustomAuthProvider>
  );
}
