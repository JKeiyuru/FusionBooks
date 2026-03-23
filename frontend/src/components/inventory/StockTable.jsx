// frontend/src/components/inventory/StockTable.jsx
import Table from '../ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import Button from '../ui/Button';

const StockTable = ({ products, onUpdateStock, loading }) => {
  const columns = [
    { header: 'Product', key: 'name', render: (row) => (
      <div>
        <div className="font-medium text-gray-900">{row.name}</div>
        <div className="text-sm text-gray-500">SKU: {row.sku}</div>
      </div>
    )},
    { header: 'Category', key: 'category' },
    { 
      header: 'Stock', 
      key: 'stock',
      render: (row) => (
        <div>
          <span className={`font-medium ${
            row.stock === 0 ? 'text-red-600' :
            row.stock <= row.lowStockThreshold ? 'text-yellow-600' :
            'text-green-600'
          }`}>
            {row.stock}
          </span>
          <span className="text-xs text-gray-500 ml-1">
            (Threshold: {row.lowStockThreshold})
          </span>
        </div>
      )
    },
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
      header: 'Value', 
      key: 'value',
      render: (row) => formatCurrency(row.stock * row.cost)
    },
  ];

  const actions = (row) => (
    <Button
      variant="outline"
      size="sm"
      onClick={() => onUpdateStock(row)}
    >
      Update Stock
    </Button>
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

export default StockTable;