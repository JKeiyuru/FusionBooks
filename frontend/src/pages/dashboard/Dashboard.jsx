// frontend/src/pages/dashboard/Dashboard.jsx
import { useQuery } from 'react-query';
import { getSales } from '../../services/salesService';
import { getProducts } from '../../services/productService';
import { getLowStockProducts } from '../../services/productService';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  CurrencyDollarIcon,
  ShoppingBagIcon,
  CubeIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const { data: salesData, isLoading: salesLoading } = useQuery('sales', () =>
    getSales({ limit: 100 })
  );

  const { data: productsData } = useQuery('products', () =>
    getProducts({ limit: 100 })
  );

  const { data: lowStockData } = useQuery('lowStock', getLowStockProducts);

  // Calculate statistics
  const totalSales = salesData?.summary?.totalSales || 0;
  const totalTransactions = salesData?.summary?.totalTransactions || 0;
  const totalProducts = productsData?.total || 0;
  const lowStockCount = lowStockData?.count || 0;

  // Prepare chart data
  const chartData = salesData?.data?.map(sale => ({
    date: new Date(sale.createdAt).toLocaleDateString(),
    amount: sale.totalAmount,
  })) || [];

  const stats = [
    {
      name: 'Total Sales',
      value: formatCurrency(totalSales),
      icon: CurrencyDollarIcon,
      change: '+12.5%',
      changeType: 'positive',
    },
    {
      name: 'Transactions',
      value: totalTransactions.toString(),
      icon: ShoppingBagIcon,
      change: '+8.2%',
      changeType: 'positive',
    },
    {
      name: 'Products',
      value: totalProducts.toString(),
      icon: CubeIcon,
      change: '+3',
      changeType: 'positive',
    },
    {
      name: 'Low Stock Alerts',
      value: lowStockCount.toString(),
      icon: ExclamationTriangleIcon,
      change: lowStockCount > 0 ? 'Action needed' : 'All good',
      changeType: lowStockCount > 0 ? 'negative' : 'neutral',
    },
  ];

  if (salesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your store today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="bg-white overflow-hidden shadow-sm rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div
                        className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === 'positive'
                            ? 'text-green-600'
                            : stat.changeType === 'negative'
                            ? 'text-red-600'
                            : 'text-gray-500'
                        }`}
                      >
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      <div className="bg-white shadow-sm rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Sales Overview</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#3B82F6"
                fill="#93C5FD"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockCount > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <span className="font-medium">Low Stock Alert!</span>
                {' '}You have {lowStockCount} products running low on stock.
                <a href="/inventory" className="ml-2 font-medium underline text-yellow-700 hover:text-yellow-600">
                  View inventory →
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;