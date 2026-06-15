import React from 'react';
import { AuthContext } from '../context/AuthContext';

export default function Admin() {
  const [orders, setOrders] = React.useState([]);
  const [newItem, setNewItem] = React.useState({ name: '', price: '', category: 'lemonade', description: '' });
  const { token, user } = React.useContext(AuthContext);

  React.useEffect(() => {
    if (token && user?.role === 'admin') {
      // ИСПРАВЛЕНО: Перевели запрос заказов на рабочий порт 5006
      fetch('http://localhost:5006/api/orders', { 
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Ошибка сервера: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch(err => console.error("Не удалось загрузить заказы в админку:", err));
    }
  }, [token, user]);

  const updateStatus = (id, newStatus) => {
    // ИСПРАВЛЕНО: Перевели изменение статуса заказа на порт 5006
    fetch(`http://localhost:5006/api/orders/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ status: newStatus })
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(() => {
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    })
    .catch(() => alert("Не удалось обновить статус заказа"));
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    
    const defaultVariants = newItem.category === 'lemonade' 
      ? [{ "name": "0.5 л", "price": Number(newItem.price) }, { "name": "1.0 л", "price": Number(newItem.price) * 1.8 }]
      : [{ "name": "150 г", "price": Number(newItem.price) }];

    // ИСПРАВЛЕНО: Перевели добавление товара на порт 5006
    fetch('http://localhost:5006/api/menu', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ 
        name: newItem.name,
        category: newItem.category,
        description: newItem.description || "Вкусная позиция нашего меню",
        variants: defaultVariants,
        image: newItem.category === 'lemonade' ? '/images/moxito.jpg' : '/images/grenki.jpg' // Локальные заглушки по умолчанию
      })
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    })
    .then(() => {
      alert("Товар успешно добавлен в меню БАРРЕЛЬ!");
      setNewItem({ name: '', price: '', category: 'lemonade', description: '' });
    })
    .catch(() => alert("Ошибка при добавлении товара"));
  };

  if (user?.role !== 'admin') return <h2 style={{ padding: '20px' }}>Доступ запрещен. Вы не администратор.</h2>;

  return (
    <div className="animate-fade-in" style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>⚙️ Панель Администратора «БАРРЕЛЬ»</h1>
      
      <h2 style={{ marginTop: '30px' }}>📦 Управление заказами клиентов</h2>
      {orders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', margin: '15px 0' }}>Активных заказов в системе нет.</p>
      ) : (
        orders.map(o => (
          <div key={o.id} style={{ background: '#fff', border: '1px solid var(--border-light)', padding: '20px', margin: '15px 0', borderRadius: '12px', boxShadow: 'var(--shadow-sm)' }}>
            <p><strong>Заказ #{o.id}</strong> от пользователя: <b>{o.username}</b></p>
            <p style={{ margin: '5px 0' }}>Сумма к оплате: <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{o.totalPrice} руб.</span></p>
            <p>Текущий статус на кухне: <b style={{ color: 'var(--primary)' }}>{o.status}</b></p>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button onClick={() => updateStatus(o.id, 'В пути')} style={{ background: '#e2e8f0', color: '#1a1a1a' }}>🚚 Отправить в путь</button>
              <button onClick={() => updateStatus(o.id, 'Доставлен')}>✅ Отметить как доставлен</button>
            </div>
          </div>
        ))
      )}

      <h2 style={{ marginTop: '40px' }}>➕ Добавить новый товар на витрину</h2>
      <form onSubmit={handleAddItem} style={{ background: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
        <input 
          type="text" 
          placeholder="Название напитка или закуски" 
          value={newItem.name} 
          onChange={e => setNewItem({...newItem, name: e.target.value})} 
          required 
        />
        <input 
          type="number" 
          placeholder="Базовая цена (руб.)" 
          value={newItem.price} 
          onChange={e => setNewItem({...newItem, price: e.target.value})} 
          required 
        />
        <input 
          type="text" 
          placeholder="Краткое аппетитное описание товара" 
          value={newItem.description} 
          onChange={e => setNewItem({...newItem, description: e.target.value})} 
          required 
        />
        <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
          <option value="lemonade">🍹 Разливной лимонад</option>
          <option value="snacks">🍿 Снеки и закуски</option>
        </select>
        <button type="submit" style={{ alignSelf: 'flex-start', padding: '12px 30px' }}>Добавить на сайт</button>
      </form>
    </div>
  );
}
