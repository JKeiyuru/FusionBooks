// frontend/src/components/inventory/AddStockModal.jsx
import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { INVENTORY_TYPES, INVENTORY_REASONS } from '../../utils/constants';

const AddStockModal = ({ product, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    type: 'IN',
    quantity: 1,
    reason: 'purchase',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(product._id, formData);
      onClose();
    } catch (error) {
      console.error('Failed to update stock:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={`Update Stock - ${product.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-gray-50 p-3 rounded-lg mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Current Stock:</span>
            <span className="font-medium">{product.stock} units</span>
          </div>
        </div>

        <Select
          label="Transaction Type"
          options={INVENTORY_TYPES}
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          required
        />

        <Input
          label="Quantity"
          type="number"
          min="1"
          value={formData.quantity}
          onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
          required
        />

        <Select
          label="Reason"
          options={INVENTORY_REASONS}
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          required
        />

        <Input
          label="Notes (Optional)"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />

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
            Update Stock
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddStockModal;