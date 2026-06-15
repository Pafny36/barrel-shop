import React from 'react';

export const CartContext = React.createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = React.useState([]);

  // Добавление нового товара или увеличение счетчика, если он уже есть
  const addToCart = (product, selectedVariant) => {
    const cartId = `${product.id}-${selectedVariant.name}`;

    setCartItems(prev => {
      const exist = prev.find(item => item.cartId === cartId);
      if (exist) {
        return prev.map(item => item.cartId === cartId ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { 
        cartId,
        id: product.id,
        name: `${product.name} (${selectedVariant.name})`,
        price: selectedVariant.price,
        qty: 1 
      }];
    });
  };

  // Увеличение количества прямо из корзины
  const incrementQty = (cartId) => {
    setCartItems(prev => prev.map(item => 
      item.cartId === cartId ? { ...item, qty: item.qty + 1 } : item
    ));
  };

  // Уменьшение количества прямо из корзины
  const decrementQty = (cartId) => {
    setCartItems(prev => prev.map(item => {
      if (item.cartId === cartId) {
        const newQty = item.qty - 1;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean)); // Удаляем товар, если qty стало 0
  };

  // Полное удаление товара по кнопке
  const removeFromCart = (cartId) => {
    setCartItems(prev => prev.filter(item => item.cartId !== cartId));
  };

  const clearCart = () => setCartItems([]);

  const getCartTotal = () => cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      incrementQty, 
      decrementQty, 
      removeFromCart, 
      clearCart, 
      getCartTotal 
    }}>
      {children}
    </CartContext.Provider>
  );
};
