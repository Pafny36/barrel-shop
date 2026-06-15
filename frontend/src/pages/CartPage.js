import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export default function CartPage() {
  const { 
    cartItems, 
    getCartTotal, 
    clearCart, 
    incrementQty, 
    decrementQty, 
    removeFromCart 
  } = useContext(CartContext);
  
  const { user, token } = useContext(AuthContext);
  const [tips, setTips] = useState(0);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return alert("Введите код купона!");

    fetch('http://localhost:5006/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode.trim() })
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(data => {
      setDiscount(data.discountPercent);
      alert(`Купон успешно применен! Ваша скидка: ${data.discountPercent}%`);
    })
    .catch(() => alert("Неверный или просроченный купон"));
  };

  const totalBeforeDiscount = getCartTotal();
  const discountAmount = Math.round((totalBeforeDiscount * discount) / 100);
  const finalPrice = totalBeforeDiscount - discountAmount + Number(tips);

  const handleOrderSubmit = () => {
    if (!user) return alert("Пожалуйста, войдите в систему для оформления заказа");
    if (cartItems.length === 0) return alert("Ваша корзина пуста!");
    
    fetch('http://localhost:5006/api/orders', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` // Добавлен строгий Bearer формат
      },
      body: JSON.stringify({ 
        items: cartItems, 
        totalPrice: finalPrice, 
        tips: Number(tips) 
      })
    })
    .then(res => {
      // ИСПРАВЛЕНО: Проверяем, что сервер вернул статус 200-299, прежде чем читать JSON
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error("Ошибка авторизации. Пожалуйста, перезайдите в аккаунт.");
        }
        throw new Error("Не удалось сохранить заказ на сервере.");
      }
      return res.json();
    })
    .then(() => {
      alert("Заказ успешно оформлен!");
      clearCart();
      // ИСПРАВЛЕНО: Безопасное перенаправление без сбоев рендеринга
      setTimeout(() => {
        window.location.href = '/tracking';
      }, 100);
    })
    .catch((err) => alert(err.message || "Ошибка при оформлении заказа"));
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '650px', margin: '0 auto' }}>
      <h2>🛒 Ваша корзина</h2>
      {cartItems.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '15px' }}>Корзина пуста. Добавьте товары из меню!</p>
      ) : (
        <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)' }}>
          
          {/* Список товаров со счетчиками */}
          {cartItems.map(item => (
            <div key={item.cartId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0', borderBottom: '1px solid #edf2f7' }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: '500' }}>{item.name}</span>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {item.price} руб. / шт.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginRight: '25px' }}>
                <button 
                  onClick={() => decrementQty(item.cartId)} 
                  style={{ padding: '4px 10px', background: '#e2e8f0', color: '#1a1a1a', fontSize: '14px', borderRadius: '6px' }}
                >
                  -
                </button>
                <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                <button 
                  onClick={() => incrementQty(item.cartId)} 
                  style={{ padding: '4px 10px', background: '#e2e8f0', color: '#1a1a1a', fontSize: '14px', borderRadius: '6px' }}
                >
                  +
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', minWidth: '120px', justifyContent: 'flex-end' }}>
                <span style={{ fontWeight: '600' }}>{item.price * item.qty} руб.</span>
                <button 
                  onClick={() => removeFromCart(item.cartId)} 
                  style={{ background: '#fee2e2', color: '#b91c1c', padding: '6px 10px', fontSize: '12px', borderRadius: '6px' }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}

          {/* Форма купона */}
          <form onSubmit={handleApplyCoupon} style={{ margin: '25px 0 20px', display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Введите промокод..." 
              value={couponCode} 
              onChange={e => setCouponCode(e.target.value)} 
              style={{ flex: 1 }}
            />
            <button type="submit" style={{ padding: '0 20px' }}>Применить</button>
          </form>

          {/* Выбор чаевых */}
          <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label style={{ fontSize: '14px', fontWeight: '500' }}>💝 Оставить чаевые курьеру: </label>
            <select value={tips} onChange={e => setTips(Number(e.target.value))} style={{ padding: '6px 12px' }}>
              <option value="0">0 руб</option>
              <option value="50">50 руб</option>
              <option value="100">100 руб</option>
              <option value="150">150 руб</option>
            </select>
          </div>

          {/* Блок чека */}
          <div style={{ borderTop: '2px dashed #edf2f7', paddingTop: '20px', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Сумма товаров:</span>
              <span>{totalBeforeDiscount} руб.</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b91c1c', fontWeight: '500' }}>
                <span>Скидка по купону ({discount}%):</span>
                <span>-{discountAmount} руб.</span>
              </div>
            )}
            {tips > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Чаевые курьеру:</span>
                <span>{tips} руб.</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', borderTop: '1px solid #edf2f7', paddingTop: '10px' }}>
              <h3>Итого к оплате:</h3>
              <h3 style={{ color: 'var(--accent-green)' }}>{finalPrice} руб.</h3>
            </div>
          </div>

          <button onClick={handleOrderSubmit} style={{ width: '100%', marginTop: '25px', padding: '14px', fontSize: '16px' }}>
            💳 Оплатить и оформить доставку
          </button>
        </div>
      )}
    </div>
  );
}
