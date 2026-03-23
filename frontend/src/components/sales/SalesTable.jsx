// frontend/src/components/sales/SalesTable.jsx
import Table from '../ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';
import { format } from 'date-fns';

const SalesTable = ({ sales, onViewDetails, loading }) => {
  const columns = [
    { 
      header: 'Invoice #', 
      key: 'invoiceNumber',
      render: (row) => (
        <button
          onClick={() => onViewDetails(row)}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          {row.invoiceNumber}
        </button>
      )
    },
    { 
      header: 'Date', 
      key: 'createdAt',
      render: (row) => format(new Date(row.createdAt), 'dd/MM/yyyy HH:mm')
    },
    { 
      header: 'Items', 
      key: 'items',
      render: (row) => row.items.reduce((sum, item) => sum + item.quantity, 0)
    },
    { 
      header: 'Total', 
      key: 'totalAmount',
      render: (row) => formatCurrency(row.totalAmount)
    },
    { 
      header: 'Payment', 
      key: 'payments',
      render: (row) => (
        <span className="capitalize">{row.payments[0]?.method}</span>
      )
    },
    { 
      header: 'Cashier', 
      key: 'cashier',
      render: (row) => row.cashier?.name || 'N/A'
    },
  ];

  return (
    <Table
      columns={columns}
      data={sales}
      loading={loading}
    />
  );
};

export default SalesTable;