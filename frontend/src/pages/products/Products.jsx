// frontend/src/pages/products/Products.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../services/productService';
import ProductTable from '../../components/products/ProductTable';
import ProductForm from '../../components/products/ProductForm';
import CategoryFilter from '../../components/products/CategoryFilter';
import PriceEditor from '../../components/products/PriceEditor';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { PlusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Products = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPriceEditor, setShowPriceEditor] = useState(false);
  const queryClient = useQueryClient();

  // Fetch products
  const { data: productsData, isLoading } = useQuery(
    ['products', { category: selectedCategory, search: searchTerm }],
    () => getProducts({ category: selectedCategory, search: searchTerm }),
    { keepPreviousData: true }
  );

  // Create product mutation
  const createMutation = useMutation(createProduct, {
    onSuccess: () => {
      queryClient.invalidateQueries('products');
      toast.success('Product created successfully');
      setShowForm(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create product');
    },
  });

  // Update product mutation
  const updateMutation = useMutation(
    ({ id, data }) => updateProduct(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
        toast.success('Product updated successfully');
        setShowForm(false);
        setSelectedProduct(null);
      },
      onError: () => toast.error('Failed to update product'),
    }
  );

  // Delete product mutation
  const deleteMutation = useMutation(deleteProduct, {
    onSuccess: () => {
      queryClient.invalidateQueries('products');
      toast.success('Product deleted successfully');
    },
    onError: () => toast.error('Failed to delete product'),
  });

  const categories = [...new Set(productsData?.data?.map(p => p.category) || [])];

  const handleSubmit = async (formData) => {
    if (selectedProduct) {
      await updateMutation.mutateAsync({ id: selectedProduct._id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowForm(true);
  };

  const handleDelete = async (product) => {
    if (window.confirm(`Are you sure you want to delete ${product.name}?`)) {
      await deleteMutation.mutateAsync(product._id);
    }
  };

  const handleEditPrices = (product) => {
    setSelectedProduct(product);
    setShowPriceEditor(true);
  };

  const handleUpdatePrices = async (id, data) => {
    await updateMutation.mutateAsync({ id, data });
  };

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setSelectedProduct(null);
            setShowForm(true);
          }}
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <input
          type="text"
          placeholder="Search products..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onChange={setSelectedCategory}
        />
      </div>

      {/* Products Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <ProductTable
          products={productsData?.data || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onEditPrices={handleEditPrices}
          loading={isLoading}
        />
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <Modal
          title={selectedProduct ? 'Edit Product' : 'Add New Product'}
          onClose={() => {
            setShowForm(false);
            setSelectedProduct(null);
          }}
        >
          <ProductForm
            product={selectedProduct}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setSelectedProduct(null);
            }}
            isLoading={createMutation.isLoading || updateMutation.isLoading}
          />
        </Modal>
      )}

      {/* Price Editor Modal */}
      {showPriceEditor && selectedProduct && (
        <PriceEditor
          product={selectedProduct}
          onUpdate={handleUpdatePrices}
          onClose={() => {
            setShowPriceEditor(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
};

export default Products;