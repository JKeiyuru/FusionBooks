// frontend/src/components/products/PriceEditor.jsx
import { useState } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';

const PriceEditor = ({ product, onUpdate, onClose }) => {
  const [price, setPrice] = useState(product.price);
  const [cost, setCost] = useState(product.cost);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onUpdate(product._id, { price, cost });
      onClose();
    } catch (error) {
      console.error('Failed to update prices:', error);
    } finally {
      setLoading(false);
    }
  };

  const profit = price - cost;
  const margin = price > 0 ? (profit / price) * 100 : 0;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-medium mb-4">Edit Prices - {product.name}</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Cost Price"
            type="number"
            step="0.01"
            value={cost}
            onChange={(e) => setCost(parseFloat(e.target.value))}
            required
          />
          
          <Input
            label="Selling Price"
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(parseFloat(e.target.value))}
            required
          />
          
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Profit:</span>
              <span className="font-medium text-green-600">{formatCurrency(profit)}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-gray-600">Margin:</span>
              <span className="font-medium text-green-600">{margin.toFixed(2)}%</span>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              isLoading={loading}
            >
              Update Prices
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PriceEditor;