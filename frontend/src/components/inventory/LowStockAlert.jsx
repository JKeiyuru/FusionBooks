/* eslint-disable no-unused-vars */
// frontend/src/components/inventory/LowStockAlert.jsx
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { formatCurrency } from '../../utils/formatCurrency';

const LowStockAlert = ({ products, onViewProduct }) => {
  if (!products || products.length === 0) return null;

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Low Stock Alert
          </h3>
          <div className="mt-2 text-sm text-yellow-700">
            <p>The following products are running low on stock:</p>
            <ul className="mt-2 space-y-1">
              {products.map(product => (
                <li key={product._id} className="flex justify-between items-center">
                  <span>
                    {product.name} - <span className="font-medium">{product.stock}</span> units left
                    (Threshold: {product.lowStockThreshold})
                  </span>
                  <button
                    onClick={() => onViewProduct(product)}
                    className="text-yellow-800 underline hover:text-yellow-900"
                  >
                    Update Stock
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LowStockAlert;