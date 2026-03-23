// frontend/src/components/users/UserTable.jsx
import Table from '../ui/Table';
import RoleBadge from './RoleBadge';
import Button from '../ui/Button';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const UserTable = ({ users, onEdit, onDelete, loading }) => {
  const columns = [
    { header: 'Name', key: 'name' },
    { header: 'Email', key: 'email' },
    { 
      header: 'Role', 
      key: 'role',
      render: (row) => <RoleBadge role={row.role} />
    },
    { 
      header: 'Last Login', 
      key: 'lastLogin',
      render: (row) => row.lastLogin ? format(new Date(row.lastLogin), 'dd/MM/yyyy HH:mm') : 'Never'
    },
    { 
      header: 'Status', 
      key: 'isActive',
      render: (row) => (
        <span className={`px-2 py-1 text-xs rounded-full ${
          row.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
  ];

  const actions = (row) => (
    <div className="flex space-x-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onEdit(row)}
      >
        <PencilIcon className="h-4 w-4" />
      </Button>
      <Button
        variant="danger"
        size="sm"
        onClick={() => onDelete(row)}
      >
        <TrashIcon className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <Table
      columns={columns}
      data={users}
      actions={actions}
      loading={loading}
    />
  );
};

export default UserTable;