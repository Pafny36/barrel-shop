import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const location = useLocation();
  const navigate = useNavigate();

  const totalItemsInCart = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="header-container">
        <Link to="/" className="header-logo" style={{ color: 'var(--primary)' }}>
          <span className="logo-emoji">🛢️</span> 
          <span className="logo-text" style={{ fontWeight: '900', textTransform: 'uppercase' }}>Баррель</span>
        </Link>

        <nav className="header-nav">
          <Link to="/lemonades" className={`nav-link ${location.pathname === '/lemonades' ? 'active' : ''}`}>🍹 Лимонады</Link>
          <Link to="/snacks" className={`nav-link ${location.pathname === '/snacks' ? 'active' : ''}`}>🍿 Закуски</Link>
          <Link to="/reviews" className={`nav-link ${location.pathname === '/reviews' ? 'active' : ''}`}>💬 Отзывы</Link>
          {user && <Link to="/tracking" className={`nav-link ${location.pathname === '/tracking' ? 'active' : ''}`}>🚚 Статус заказа</Link>}
          <Link to="/cart" className={`nav-link ${location.pathname === '/cart' ? 'active' : ''}`}>
            🛒 Корзина {totalItemsInCart > 0 && <span className="cart-badge">{totalItemsInCart}</span>}
          </Link>
          {user && <Link to="/profile" className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}>👤 Профиль</Link>}
          {user?.role === 'admin' && <Link to="/admin" className={`nav-link admin-link ${location.pathname === '/admin' ? 'active' : ''}`}>⚙️ Админ</Link>}
        </nav>

        <div className="header-auth">
          {user ? (
            <div className="user-profile animate-fade-in">
              <span className="user-name">Привет, {user.username}!</span>
              <button onClick={handleLogoutClick} className="btn-logout">Выйти</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login"><button style={{ padding: '8px 16px', fontSize: '13px' }}>Войти</button></Link>
              <Link to="/register"><button style={{ padding: '8px 16px', fontSize: '13px', background: '#1a1a1a' }}>Регистрация</button></Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
