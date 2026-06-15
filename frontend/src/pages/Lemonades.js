import React, { useState, useEffect, useContext } from 'react';
import { CartContext } from '../context/CartContext';

export default function Lemonades() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedVariants, setSelectedVariants] = useState({});
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    fetch('http://localhost:5006/api/menu')
      .then(res => res.json())
      .then(data => {
        const lemonades = data.filter(i => i.category === 'lemonade');
        setItems(lemonades);
        
        // Гарантированно выставляем первый доступный объем (0.5 л) для каждой позиции
        const initialVariants = {};
        lemonades.forEach(item => {
          if (item.variants && item.variants.length > 0) {
            initialVariants[item.id] = item.variants[0]; // Берем самый первый объект объема
          }
        });
        setSelectedVariants(initialVariants);
      })
      .catch(err => console.error("Ошибка сети:", err));
  }, []);

  const handleVariantChange = (itemId, variantName, itemVariants) => {
    const variant = itemVariants.find(v => v.name === variantName);
    setSelectedVariants(prev => ({ ...prev, [itemId]: variant }));
  };

  const filteredItems = items
    .filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const priceA = selectedVariants[a.id]?.price || a.variants[0]?.price || 0;
      const priceB = selectedVariants[b.id]?.price || b.variants[0]?.price || 0;
      if (sortBy === 'low') return priceA - priceB;
      if (sortBy === 'high') return priceB - priceA;
      return 0;
    });

  return (
    <div className="animate-fade-in">
      <h2>🍹 Освежающие разливные лимонады</h2>
      
      <div style={{ display: 'flex', gap: '15px', margin: '20px 0' }}>
        <input type="text" placeholder="Поиск лимонада..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="default">По умолчанию</option>
          <option value="low">Сначала дешевые</option>
          <option value="high">Сначала дорогие</option>
        </select>
      </div>

      <div className="menu-grid">
        {filteredItems.map(item => {
          // ИСПРАВЛЕНО: Безопасный выбор текущего объема или дефолтного первого из массива
          const currentVariant = selectedVariants[item.id] || item.variants[0];
          
          return (
            <div key={item.id} className="product-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ width: '100%', height: '200px', borderRadius: '8px', overflow: 'hidden' }}>
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <h3 style={{ marginTop: '15px' }}>{item.name}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '8px 0', minHeight: '40px' }}>{item.description}</p>
              </div>
              
              <div>
                <div style={{ margin: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px' }}>Объем:</span>
                  <select value={currentVariant?.name} onChange={e => handleVariantChange(item.id, e.target.value, item.variants)}>
                    {item.variants.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p className="product-price">{currentVariant?.price} руб.</p>
                  <button onClick={() => addToCart(item, currentVariant)}>В корзину</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
