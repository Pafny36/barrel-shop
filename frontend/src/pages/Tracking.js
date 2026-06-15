import React from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Tracking() {
  const [orders, setOrders] = React.useState([]);
  const { token } = React.useContext(AuthContext);

  React.useEffect(() => {
    if (!token) return;
    
    const fetchOrders = () => {
      // ИСПРАВЛЕНО: строго порт 5006
      fetch('http://localhost:5006/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => {
        if (!res.ok) throw new Error("Ошибка сети");
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch(err => console.error("Ошибка обновления статуса:", err));
    };

    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); 
    return () => clearInterval(interval);
  }, [token]);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h2>🚚 Ваши заказы и Статус доставки</h2>
      
      {orders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '15px' }}>У вас пока нет активных заказов.</p>
      ) : (
        orders.map(order => {
          const passedMinutes = Math.floor((Date.now() - order.createdAt) / 60000);
          const timeLeft = Math.max(0, (order.deliveryMinutes || 30) - passedMinutes);

          return (
            <div key={order.id} style={{ background: '#fff', margin: '20px 0', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', border: '1px solid #edf2f7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <h3>Заказ #{order.id}</h3>
                <span style={{ 
                  background: order.status === 'Доставлен' ? '#c6f6d5' : '#feebc8', 
                  color: order.status === 'Доставлен' ? '#22543d' : '#744210',
                  padding: '4px 10px', 
                  borderRadius: '20px', 
                  fontSize: '13px', 
                  fontWeight: 'bold' 
                }}>
                  {order.status}
                </span>
              </div>
              
              <div style={{ margin: '15px 0', fontSize: '14px', color: 'var(--text-dark)' }}>
                {order.items && order.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                    <span>• {item.name} <b>x{item.qty}</b></span>
                    <span>{item.price * item.qty} руб.</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '10px', marginTop: '10px' }}>
                <p>Оплачено (с чаевыми): <b>{order.totalPrice} руб.</b></p>
              </div>

              {order.status !== 'Доставлен' && timeLeft > 0 ? (
                <p style={{ color: 'var(--accent-green)', marginTop: '15px', fontWeight: 'bold' }}>
                  ⏳ Ориентировочно прибудет через: {timeLeft} мин.
                </p>
              ) : (
                <p style={{ color: '#3182ce', marginTop: '15px', fontWeight: 'bold' }}>✅ Заказ успешно доставлен!</p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
