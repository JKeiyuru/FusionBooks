// frontend/src/components/pos/Cart.jsx
import { useCart } from '../../context/CartContext';
import CartItem from './CartItem';
import Button from '../ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';

const Cart = ({ onCheckout }) => {
  const { cart, cartTotal, cartCount } = useCart();

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold">Current Sale</h2>
        <p className="text-sm text-gray-500">{cartCount} items</p>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {cart.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>No items in cart</p>
            <p className="text-sm">Scan or search products to add</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <CartItem key={item.productId} item={item} />
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex justify-between text-lg font-semibold mb-4">
          <span>Total:</span>
          <span>{formatCurrency(cartTotal)}</span>
        </div>

        <Button
          variant="success"
          size="lg"
          className="w-full"
          onClick={onCheckout}
          disabled={cart.length === 0}
        >
          Checkout
        </Button>
      </div>
    </div>
  );
};

export default Cart;