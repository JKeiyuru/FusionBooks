// frontend/src/components/products/ProductTable.jsx
import Table from '../ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import Button from '../ui/Button';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const ProductTable = ({ products, onEdit, onDelete, loading }) => {
  const columns = [
    { header: 'Name', key: 'name' },
    { header: 'SKU', key: 'sku' },
    { header: 'Category', key: 'category' },
    { 
      header: 'Cost', 
      key: 'cost',
      render: (row) => formatCurrency(row.cost)
    },
    { 
      header: 'Price', 
      key: 'price',
      render: (row) => formatCurrency(row.price)
    },
    { 
      header: 'Stock', 
      key: 'stock',
      render: (row) => (
        <span className={`font-medium ${
          row.stock === 0 ? 'text-red-600' :
          row.stock <= row.lowStockThreshold ? 'text-yellow-600' :
          'text-green-600'
        }`}>
          {row.stock}
        </span>
      )
    },
  ];

  const actions = (row) => (
    <div className="flex space-x-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onEdit(row)}
      >
        <PencilIcon className="h-4 w-4" />
      </Button>
      <Button
        variant="danger"
        size="sm"
        onClick={() => onDelete(row)}
      >
        <TrashIcon className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <Table
      columns={columns}
      data={products}
      actions={actions}
      loading={loading}
    />
  );
};

export default ProductTable;