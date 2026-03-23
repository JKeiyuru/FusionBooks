/* eslint-disable no-unused-vars */
// frontend/src/pages/sales/Sales.jsx
import { useState } from 'react';
import { useQuery } from 'react-query';
import { getSales, getSale } from '../../services/salesService';
import SalesTable from '../../components/sales/SalesTable';
import SalesSummary from '../../components/sales/SalesSummary';
import SalesChart from '../../components/sales/SalesChart';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Sales = () => {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    page: 1,
    limit: 20,
  });
  const [selectedSale, setSelectedSale] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  // Fetch sales
  const { data: salesData, isLoading } = useQuery(
    ['sales', filters],
    () => getSales(filters),
    { keepPreviousData: true }
  );

  // Fetch sale details
  const { data: saleDetails, isLoading: detailsLoading } = useQuery(
    ['sale', selectedSale?._id],
    () => selectedSale ? getSale(selectedSale._id) : null,
    { enabled: !!selectedSale }
  );

  const handleViewDetails = async (sale) => {
    setSelectedSale(sale);
    setShowDetails(true);
  };

  const handleDateChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleReset = () => {
    setFilters({
      startDate: '',
      endDate: '',
      page: 1,
      limit: 20,
    });
  };

  // Prepare chart data
  const chartData = salesData?.data?.map(sale => ({
    date: format(new Date(sale.createdAt), 'dd/MM'),
    amount: sale.totalAmount,
  })) || [];

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Sales History</h1>
        <p className="text-gray-600">View and manage all sales transactions</p>
      </div>

      {/* Summary Cards */}
      <SalesSummary summary={salesData?.summary} />

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Start Date"
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleDateChange}
          />
          <Input
            label="End Date"
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleDateChange}
          />
          <div className="flex items-end">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleReset}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Sales Chart */}
      {chartData.length > 0 && (
        <SalesChart data={chartData} title="Sales Trend" />
      )}

      {/* Sales Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden mt-6">
        <SalesTable
          sales={salesData?.data || []}
          onViewDetails={handleViewDetails}
          loading={isLoading}
        />
        
        {/* Pagination */}
        {salesData && salesData.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
            <Button
              variant="outline"
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              disabled={filters.page === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-700">
              Page {filters.page} of {salesData.pages}
            </span>
            <Button
              variant="outline"
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              disabled={filters.page === salesData.pages}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Sale Details Modal */}
      {showDetails && saleDetails && (
        <Modal
          title={`Sale Details - ${saleDetails.data.invoiceNumber}`}
          onClose={() => {
            setShowDetails(false);
            setSelectedSale(null);
          }}
        >
          {detailsLoading ? (
            <Loader />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">
                    {format(new Date(saleDetails.data.createdAt), 'dd/MM/yyyy HH:mm')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Cashier</p>
                  <p className="font-medium">{saleDetails.data.cashier?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Payment Method</p>
                  <p className="font-medium capitalize">
                    {saleDetails.data.payments[0]?.method}
                  </p>
                </div>
                {saleDetails.data.payments[0]?.mpesaCode && (
                  <div>
                    <p className="text-sm text-gray-500">M-Pesa Code</p>
                    <p className="font-medium">{saleDetails.data.payments[0].mpesaCode}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Items</p>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Product</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Qty</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Price</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {saleDetails.data.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-2 text-sm">{item.name}</td>
                          <td className="px-4 py-2 text-sm text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm text-right">{formatCurrency(item.price)}</td>
                          <td className="px-4 py-2 text-sm text-right">{formatCurrency(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan="3" className="px-4 py-2 text-sm font-medium text-right">Total:</td>
                        <td className="px-4 py-2 text-sm font-bold text-right">
                          {formatCurrency(saleDetails.data.totalAmount)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {saleDetails.data.customerInfo?.name && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Customer Information</p>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p><strong>Name:</strong> {saleDetails.data.customerInfo.name}</p>
                    {saleDetails.data.customerInfo.phone && (
                      <p><strong>Phone:</strong> {saleDetails.data.customerInfo.phone}</p>
                    )}
                    {saleDetails.data.customerInfo.email && (
                      <p><strong>Email:</strong> {saleDetails.data.customerInfo.email}</p>
                    )}
                  </div>
                </div>
              )}

              {saleDetails.data.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notes</p>
                  <p className="text-sm">{saleDetails.data.notes}</p>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <Button variant="secondary" onClick={() => setShowDetails(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

export default Sales;