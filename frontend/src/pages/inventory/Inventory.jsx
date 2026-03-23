// frontend/src/pages/inventory/Inventory.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { getProducts, updateStock } from '../../services/productService';
import { getInventorySummary } from '../../services/inventoryService';
import StockTable from '../../components/inventory/StockTable';
import AddStockModal from '../../components/inventory/AddStockModal';
import InventoryFilters from '../../components/inventory/InventoryFilters';
import LowStockAlert from '../../components/inventory/LowStockAlert';
import Loader from '../../components/ui/Loader';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const Inventory = () => {
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    stockStatus: 'all',
    page: 1,
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const queryClient = useQueryClient();

  // Fetch products
  const { data: productsData, isLoading: productsLoading } = useQuery(
    ['products', filters],
    () => getProducts(filters),
    { keepPreviousData: true }
  );

  // Fetch inventory summary
  const { data: summaryData, isLoading: summaryLoading } = useQuery(
    'inventorySummary',
    getInventorySummary
  );

  // Get low stock products
  const lowStockProducts = productsData?.data?.filter(
    p => p.stock <= p.lowStockThreshold && p.stock > 0
  ) || [];

  // Update stock mutation
  const updateStockMutation = useMutation(
    ({ productId, data }) => updateStock(productId, data.quantity, data.type),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        queryClient.invalidateQueries('inventorySummary');
        toast.success('Stock updated successfully');
        setSelectedProduct(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update stock');
      },
    }
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      stockStatus: 'all',
      page: 1,
    });
  };

  const handleUpdateStock = (product) => {
    setSelectedProduct(product);
  };

  const handleSubmitStockUpdate = async (productId, data) => {
    await updateStockMutation.mutateAsync({ productId, data });
  };

  if (productsLoading || summaryLoading) {
    return <Loader />;
  }

  const summary = summaryData?.data || {};

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Inventory Management</h1>
        <p className="text-gray-600">Track and manage your stock levels</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
          <div className="text-sm text-gray-500">Total Products</div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalProducts || 0}</div>
        </div>
        <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
          <div className="text-sm text-gray-500">Stock Value</div>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(summary.totalStockValue || 0)}
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
          <div className="text-sm text-gray-500">Retail Value</div>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(summary.totalRetailValue || 0)}
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow-sm rounded-lg p-5">
          <div className="text-sm text-gray-500">Low Stock Items</div>
          <div className="text-2xl font-bold text-yellow-600">
            {summary.lowStockCount || 0}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <LowStockAlert
          products={lowStockProducts}
          onViewProduct={handleUpdateStock}
        />
      )}

      {/* Filters */}
      <InventoryFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Stock Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <StockTable
          products={productsData?.data || []}
          onUpdateStock={handleUpdateStock}
          loading={productsLoading}
        />
      </div>

      {/* Update Stock Modal */}
      {selectedProduct && (
        <AddStockModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSubmit={handleSubmitStockUpdate}
        />
      )}
    </div>
  );
};

export default Inventory;