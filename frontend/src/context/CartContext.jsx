/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/immutability */
/* eslint-disable react-refresh/only-export-components */
// frontend/src/context/CartContext.jsx
// frontend/src/context/CartContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';

export const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  useEffect(() => {
    calculateTotal();
  }, [cart]);

  const calculateTotal = () => {
    const total = cart.reduce((sum, item) => sum + item.subtotal, 0);
    setCartTotal(total);
  };

  const addToCart = (product, quantity = 1) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.productId === product._id);

      if (existingItem) {
        if (existingItem.quantity + quantity > product.stock) {
          toast.error('Insufficient stock!');
          return currentCart;
        }

        return currentCart.map(item =>
          item.productId === product._id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * item.price,
              }
            : item
        );
      }

      if (quantity > product.stock) {
        toast.error('Insufficient stock!');
        return currentCart;
      }

      toast.success('Added to cart');
      return [
        ...currentCart,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity,
          stock: product.stock,
          subtotal: product.price * quantity,
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setCart(currentCart => currentCart.filter(item => item.productId !== productId));
    toast.success('Item removed from cart');
  };

  const updateQuantity = (productId, quantity) => {
    setCart(currentCart =>
      currentCart.map(item => {
        if (item.productId === productId) {
          if (quantity > item.stock) {
            toast.error('Insufficient stock!');
            return item;
          }
          return {
            ...item,
            quantity,
            subtotal: quantity * item.price,
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const value = {
    cart,
    cartTotal,
    cartCount: cart.length,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};