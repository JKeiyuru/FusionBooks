// frontend/src/components/pos/ProductGrid.jsx
import { formatCurrency } from '../../utils/formatCurrency';
import Button from '../ui/Button';

const ProductGrid = ({ products, loading, onProductSelect }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg shadow-sm p-4 animate-pulse"
          >
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map((product) => (
        <div
          key={product._id}
          className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4"
        >
          <div className="mb-2">
            <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
            <p className="text-sm text-gray-500">{product.category}</p>
          </div>
          
          <div className="mb-3">
            <span className="text-lg font-bold text-blue-600">
              {formatCurrency(product.price)}
            </span>
            <span className="text-sm text-gray-500 ml-2">
              Stock: {product.stock}
            </span>
          </div>

          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => onProductSelect(product)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>
      ))}
    </div>
  );
};

export default ProductGrid;