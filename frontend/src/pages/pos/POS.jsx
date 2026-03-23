/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/rules-of-hooks */
// frontend/src/pages/pos/POS.jsx
import { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { getProducts } from '../../services/productService';
import { createSale } from '../../services/salesService';
import ProductGrid from '../../components/pos/ProductGrid';
import Cart from '../../components/pos/Cart';
import PaymentModal from '../../components/pos/PaymentModal';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const POS = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadProducts();
  }, [category, searchTerm]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        ...(category !== 'all' && { category }),
      };
      const response = await getProducts(params);
      setProducts(response.data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(response.data.map(p => p.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setShowPayment(true);
  };

  const handlePaymentComplete = async (paymentData) => {
    try {
      const saleData = {
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        payments: [paymentData],
        customerInfo: paymentData.customerInfo,
        cashier: user.id,
      };

      await createSale(saleData);
      toast.success('Sale completed successfully!');
      clearCart();
      setShowPayment(false);
      loadProducts(); // Refresh product stock
    } catch (error) {
      toast.error('Failed to complete sale');
    }
  };

  return (
    <div className="h-full flex">
      {/* Left side - Products */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Search and filters */}
        <div className="bg-white shadow-sm p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search products by name or barcode..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="border border-gray-300 rounded-lg px-4 py-2"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Product grid */}
        <div className="flex-1 overflow-auto p-4">
          <ProductGrid
            products={products}
            loading={loading}
            onProductSelect={(product) => useCart().addToCart(product)}
          />
        </div>
      </div>

      {/* Right side - Cart */}
      <div className="w-96 bg-gray-50 border-l border-gray-200 flex flex-col">
        <Cart onCheckout={handleCheckout} />
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          total={useCart().cartTotal}
          onClose={() => setShowPayment(false)}
          onComplete={handlePaymentComplete}
        />
      )}
    </div>
  );
};

export default POS;