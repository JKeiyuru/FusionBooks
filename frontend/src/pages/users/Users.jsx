// frontend/src/pages/users/Users.jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { getUsers, createUser, updateUser, deleteUser } from '../../services/userService';
import UserTable from '../../components/users/UserTable';
import UserForm from '../../components/users/UserForm';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Loader from '../../components/ui/Loader';
import { PlusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Users = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const queryClient = useQueryClient();

  // Fetch users
  const { data: usersData, isLoading } = useQuery('users', getUsers);

  // Create user mutation
  const createMutation = useMutation(createUser, {
    onSuccess: () => {
      queryClient.invalidateQueries('users');
      toast.success('User created successfully');
      setShowForm(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create user');
    },
  });

  // Update user mutation
  const updateMutation = useMutation(
    ({ id, data }) => updateUser(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('users');
        toast.success('User updated successfully');
        setShowForm(false);
        setSelectedUser(null);
      },
      onError: () => toast.error('Failed to update user'),
    }
  );

  // Delete user mutation
  const deleteMutation = useMutation(deleteUser, {
    onSuccess: () => {
      queryClient.invalidateQueries('users');
      toast.success('User deleted successfully');
    },
    onError: () => toast.error('Failed to delete user'),
  });

  const handleSubmit = async (formData) => {
    if (selectedUser) {
      await updateMutation.mutateAsync({ id: selectedUser._id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setShowForm(true);
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      await deleteMutation.mutateAsync(user._id);
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage system users and their roles</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setSelectedUser(null);
            setShowForm(true);
          }}
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add User
        </Button>
      </div>

      {/* Users Table */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <UserTable
          users={usersData?.data || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={isLoading}
        />
      </div>

      {/* User Form Modal */}
      {showForm && (
        <Modal
          title={selectedUser ? 'Edit User' : 'Add New User'}
          onClose={() => {
            setShowForm(false);
            setSelectedUser(null);
          }}
        >
          <UserForm
            user={selectedUser}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setSelectedUser(null);
            }}
            isLoading={createMutation.isLoading || updateMutation.isLoading}
          />
        </Modal>
      )}
    </div>
  );
};

export default Users;