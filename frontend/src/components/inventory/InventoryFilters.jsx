// frontend/src/components/inventory/InventoryFilters.jsx
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const InventoryFilters = ({ filters, onFilterChange, onReset }) => {
  const categories = ['All', 'Toys', 'Kitchen', 'Stationery', 'Electronics', 'Clothing', 'Food', 'Other'];
  const stockStatus = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input
          label="Search"
          placeholder="Search by name or SKU..."
          value={filters.search}
          onChange={(e) => onFilterChange('search', e.target.value)}
        />
        
        <Select
          label="Category"
          options={categories.map(cat => ({ value: cat.toLowerCase(), label: cat }))}
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value)}
        />
        
        <Select
          label="Stock Status"
          options={stockStatus.map(status => ({ value: status.toLowerCase(), label: status }))}
          value={filters.stockStatus}
          onChange={(e) => onFilterChange('stockStatus', e.target.value)}
        />
        
        <div className="flex items-end">
          <Button
            variant="outline"
            className="w-full"
            onClick={onReset}
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InventoryFilters;