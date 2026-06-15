import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Profile() {
  const { user, token } = useContext(AuthContext);
  const [userOrders, setUserOrders] = useState([]);

  useEffect(() => {
    if (token) {
      fetch('http://localhost:5005/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUserOrders(data);
      })
      .catch(err => console.error("Ошибка загрузки истории заказов:", err));
    }
  }, [token]);

  if (!user) return <h2 style={{ textAlign: 'center', marginTop: '40px' }}>Пожалуйста, авторизуйтесь для просмотра профиля.</h2>;

  // Расчет личной статистики
  const totalSpent = userOrders.reduce((sum, o) => sum + o.totalPrice, 0);

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Промокод ${code} скопирован в буфер обмена!`);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', alignItems: 'start' }}>
      
      {/* ЛЕВАЯ КАРТОЧКА: Информация и Статистика */}
      <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ width: '80px', height: '80px', background: 'var(--primary)', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifycontent: 'center', margin: '0 auto 10px', fontSize: '32px', fontWeight: 'bold' }}>
            {user.username[0].toUpperCase()}
          </div>
          <h3>{user.username}</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {user.role === 'admin' ? 'Администратор' : 'Покупатель'}
          </span>
        </div>

        <div style={{ borderTop: '1px solid #edf2f7', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
          <div>📊 <b>Всего заказов:</b> {userOrders.length} шт.</div>
          <div>💰 <b>Общая сумма покупок:</b> {totalSpent} руб.</div>
          <div>🔥 <b>Статус:</b> {totalSpent > 1500 ? '👑 Наш Любимый Клиент' : '🎯 Постоянный Покупатель'}</div>
        </div>

        {/* Раздел кликабельных купонов */}
        <div style={{ marginTop: '25px', paddingTop: '15px', borderTop: '1px dashed var(--primary)' }}>
          <h4 style={{ marginBottom: '10px', fontSize: '14px' }}>🎟 Ваши купоны (Клик для копирования):</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[['SUMMER50', 'Скидка 50%'], ['LEMON10', 'Скидка 10%'], ['SNACK20', 'Скидка 20%']].map(([code, desc]) => (
              <div 
                key={code} 
                onClick={() => copyToClipboard(code)}
                style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', padding: '8px', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '13px' }}
                title="Нажмите, чтобы скопировать"
              >
                <code style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{code}</code>
                <span style={{ color: 'var(--text-muted)' }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ПРАВАЯ КАРТОЧКА: История заказов */}
      <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
        <h2>📜 История ваших заказов</h2>
        {userOrders.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', marginTop: '15px' }}>Вы еще не совершали покупок в магазине БАРРЕЛЬ.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
            {userOrders.map(order => (
              <div key={order.id} style={{ border: '1px solid #edf2f7', borderRadius: '8px', padding: '15px', background: '#fcfcfc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
                  <span><b>Заказ #{order.id}</b></span>
                  <span style={{ fontWeight: '600', color: order.status === 'Доставлен' ? 'var(--accent-green)' : 'orange' }}>{order.status}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  {order.items?.map((item, idx) => (
                    <div key={idx}>• {item.name} x{item.qty} — {item.price * item.qty} руб.</div>
                  ))}
                </div>
                <div style={{ marginTop: '10px', textAlign: 'right', fontWeight: 'bold', fontSize: '14px', borderTop: '1px dashed #e2e8f0', paddingTop: '8px' }}>
                  Итого: {order.totalPrice} руб.
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
