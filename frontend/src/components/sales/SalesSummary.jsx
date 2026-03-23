// frontend/src/components/sales/SalesSummary.jsx
import { formatCurrency } from '../../utils/formatCurrency';

const SalesSummary = ({ summary }) => {
  const stats = [
    {
      label: 'Total Sales',
      value: formatCurrency(summary?.totalSales || 0),
      color: 'text-blue-600',
    },
    {
      label: 'Total Transactions',
      value: summary?.totalTransactions || 0,
      color: 'text-green-600',
    },
    {
      label: 'Average Sale',
      value: formatCurrency(summary?.averageSale || 0),
      color: 'text-purple-600',
    },
    {
      label: 'Total Discount',
      value: formatCurrency(summary?.totalDiscount || 0),
      color: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
          <div className="text-sm text-gray-500">{stat.label}</div>
          <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
        </div>
      ))}
    </div>
  );
};

export default SalesSummary;