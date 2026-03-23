// frontend/src/components/reports/ReportTable.jsx
import Table from '../ui/Table';
import { formatCurrency } from '../../utils/formatCurrency';

const ReportTable = ({ data, type }) => {
  let columns = [];

  if (type === 'sales') {
    columns = [
      { header: 'Date', key: '_id' },
      { 
        header: 'Total Sales', 
        key: 'totalSales',
        render: (row) => formatCurrency(row.totalSales)
      },
      { header: 'Transactions', key: 'totalTransactions' },
      { 
        header: 'Average Sale', 
        key: 'averageSale',
        render: (row) => formatCurrency(row.averageSale)
      },
    ];
  } else if (type === 'inventory') {
    columns = [
      { header: 'Product', key: 'name' },
      { header: 'SKU', key: 'sku' },
      { header: 'Stock', key: 'stock' },
      { 
        header: 'Value', 
        key: 'value',
        render: (row) => formatCurrency(row.value)
      },
      { header: 'Status', key: 'status' },
    ];
  } else if (type === 'profit') {
    columns = [
      { header: 'Product', key: 'name' },
      { header: 'Quantity', key: 'quantity' },
      { 
        header: 'Revenue', 
        key: 'revenue',
        render: (row) => formatCurrency(row.revenue)
      },
      { 
        header: 'Cost', 
        key: 'cost',
        render: (row) => formatCurrency(row.cost)
      },
      { 
        header: 'Profit', 
        key: 'profit',
        render: (row) => formatCurrency(row.profit)
      },
      { 
        header: 'Margin', 
        key: 'margin',
        render: (row) => `${row.margin.toFixed(2)}%`
      },
    ];
  }

  return <Table columns={columns} data={data} loading={false} />;
};

export default ReportTable;