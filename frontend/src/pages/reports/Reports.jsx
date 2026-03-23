// frontend/src/pages/reports/Reports.jsx
import { useState } from 'react';
import { useQuery } from 'react-query';
import {
  generateSalesReport,
  generateInventoryReport,
  generateProfitLossReport,
} from '../../services/reportService';
import ReportFilters from '../../components/reports/ReportFilters';
import ReportTable from '../../components/reports/ReportTable';
import ExportButton from '../../components/reports/ExportButton';
import Loader from '../../components/ui/Loader';
import Alert from '../../components/ui/Alert';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reportType, setReportType] = useState('sales');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    groupBy: 'day',
    format: 'json',
  });
  const [reportData, setReportData] = useState(null);

  // Generate report mutation
  const { isLoading, error, refetch } = useQuery(
    ['report', reportType, filters],
    () => {
      const generators = {
        sales: generateSalesReport,
        inventory: generateInventoryReport,
        profit: generateProfitLossReport,
      };
      return generators[reportType](filters);
    },
    {
      enabled: false,
      onSuccess: (data) => {
        setReportData(data.data);
        toast.success('Report generated successfully');
      },
      onError: () => {
        toast.error('Failed to generate report');
      },
    }
  );

  const handleGenerate = () => {
    if (!filters.startDate || !filters.endDate) {
      toast.error('Please select both start and end dates');
      return;
    }
    refetch();
  };

  const handleExport = () => {
    if (reportData) {
      let exportData = [];
      let filename = '';

      if (reportType === 'sales' && reportData.salesOverTime) {
        exportData = reportData.salesOverTime;
        filename = 'sales_report';
      } else if (reportType === 'inventory' && reportData.products) {
        exportData = reportData.products;
        filename = 'inventory_report';
      } else if (reportType === 'profit' && reportData.productProfitability) {
        exportData = reportData.productProfitability;
        filename = 'profit_loss_report';
      }

      // Simple CSV export
      if (exportData.length > 0) {
        const headers = Object.keys(exportData[0]);
        const csvRows = [
          headers.join(','),
          ...exportData.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
        ];
        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}_${Date.now()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600">Generate detailed business reports</p>
      </div>

      {/* Report Type Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'sales', name: 'Sales Report' },
            { id: 'inventory', name: 'Inventory Report' },
            { id: 'profit', name: 'Profit & Loss' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setReportType(tab.id);
                setReportData(null);
              }}
              className={`
                py-2 px-1 border-b-2 font-medium text-sm
                ${reportType === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters */}
      <ReportFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onGenerate={handleGenerate}
        onExport={handleExport}
        isLoading={isLoading}
      />

      {/* Report Results */}
      {isLoading && <Loader />}

      {error && (
        <Alert type="error" message="Failed to generate report. Please try again." />
      )}

      {reportData && !isLoading && (
        <div className="space-y-6">
          {/* Summary Cards */}
          {reportType === 'sales' && reportData.summary && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Revenue</div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(reportData.summary.totalRevenue)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Transactions</div>
                <div className="text-2xl font-bold text-green-600">
                  {reportData.summary.totalTransactions}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Average Transaction</div>
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(reportData.summary.averageTransaction)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Discount</div>
                <div className="text-2xl font-bold text-orange-600">
                  {formatCurrency(reportData.summary.totalDiscount)}
                </div>
              </div>
            </div>
          )}

          {reportType === 'profit' && reportData.summary && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Revenue</div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(reportData.summary.totalRevenue)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total COGS</div>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(reportData.summary.totalCOGS)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Gross Profit</div>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(reportData.summary.grossProfit)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Gross Margin</div>
                <div className="text-2xl font-bold text-purple-600">
                  {reportData.summary.grossMargin.toFixed(2)}%
                </div>
              </div>
            </div>
          )}

          {reportType === 'inventory' && reportData.summary && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Products</div>
                <div className="text-2xl font-bold text-gray-900">
                  {reportData.summary.totalProducts}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Total Stock Value</div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(reportData.summary.totalStockValue)}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Low Stock Items</div>
                <div className="text-2xl font-bold text-yellow-600">
                  {reportData.summary.lowStockCount}
                </div>
              </div>
              <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
                <div className="text-sm text-gray-500">Out of Stock</div>
                <div className="text-2xl font-bold text-red-600">
                  {reportData.summary.outOfStockCount}
                </div>
              </div>
            </div>
          )}

          {/* Top Products Section */}
          {reportType === 'sales' && reportData.topProducts && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4">Top Selling Products</h3>
              <ReportTable data={reportData.topProducts} type="profit" />
            </div>
          )}

          {/* Main Report Table */}
          {reportType === 'sales' && reportData.salesOverTime && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4">Sales Over Time</h3>
              <ReportTable data={reportData.salesOverTime} type="sales" />
            </div>
          )}

          {reportType === 'inventory' && reportData.products && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4">Inventory Details</h3>
              <ReportTable data={reportData.products} type="inventory" />
            </div>
          )}

          {reportType === 'profit' && reportData.productProfitability && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4">Product Profitability</h3>
              <ReportTable data={reportData.productProfitability} type="profit" />
            </div>
          )}

          {/* Export Button */}
          <div className="flex justify-end">
            <ExportButton
              data={
                reportType === 'sales' ? reportData.salesOverTime :
                reportType === 'inventory' ? reportData.products :
                reportType === 'profit' ? reportData.productProfitability :
                []
              }
              filename={`${reportType}_report`}
              disabled={!reportData}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;