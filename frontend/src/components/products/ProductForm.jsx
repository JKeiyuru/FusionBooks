// frontend/src/components/products/ProductForm.jsx
import { useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { PRODUCT_CATEGORIES } from '../../utils/constants';

const ProductForm = ({ product, onSubmit, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || '',
    price: product?.price || '',
    cost: product?.cost || '',
    stock: product?.stock || 0,
    lowStockThreshold: product?.lowStockThreshold || 5,
    sku: product?.sku || '',
    barcode: product?.barcode || '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Product Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <Input
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        multiline
        rows={3}
      />

      <Select
        label="Category"
        name="category"
        options={PRODUCT_CATEGORIES.map(cat => ({ value: cat, label: cat }))}
        value={formData.category}
        onChange={handleChange}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Cost Price"
          name="cost"
          type="number"
          step="0.01"
          value={formData.cost}
          onChange={handleChange}
          required
        />
        <Input
          label="Selling Price"
          name="price"
          type="number"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Initial Stock"
          name="stock"
          type="number"
          value={formData.stock}
          onChange={handleChange}
          required
        />
        <Input
          label="Low Stock Threshold"
          name="lowStockThreshold"
          type="number"
          value={formData.lowStockThreshold}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="SKU"
          name="sku"
          value={formData.sku}
          onChange={handleChange}
          required
        />
        <Input
          label="Barcode"
          name="barcode"
          value={formData.barcode}
          onChange={handleChange}
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="flex-1"
          isLoading={isLoading}
        >
          {product ? 'Update' : 'Create'} Product
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;