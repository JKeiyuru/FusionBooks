// frontend/src/components/pos/CartItem.jsx
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatCurrency';
import { MinusIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="bg-white rounded-lg shadow-sm p-3">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-medium text-gray-900">{item.name}</h4>
          <p className="text-sm text-gray-500">
            {formatCurrency(item.price)} each
          </p>
        </div>
        <button
          onClick={() => removeFromCart(item.productId)}
          className="text-red-500 hover:text-red-700"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="p-1 rounded-md bg-gray-100 hover:bg-gray-200"
            disabled={item.quantity <= 1}
          >
            <MinusIcon className="h-4 w-4" />
          </button>
          <span className="w-8 text-center">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            className="p-1 rounded-md bg-gray-100 hover:bg-gray-200"
            disabled={item.quantity >= item.stock}
          >
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
        <span className="font-medium text-blue-600">
          {formatCurrency(item.subtotal)}
        </span>
      </div>
    </div>
  );
};

export default CartItem;