// frontend/src/components/users/RoleBadge.jsx
const RoleBadge = ({ role }) => {
  const styles = {
    admin: 'bg-purple-100 text-purple-800',
    cashier: 'bg-blue-100 text-blue-800',
    warehouse: 'bg-green-100 text-green-800',
  };

  const labels = {
    admin: 'Administrator',
    cashier: 'Cashier',
    warehouse: 'Warehouse Manager',
  };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[role] || 'bg-gray-100 text-gray-800'}`}>
      {labels[role] || role}
    </span>
  );
};

export default RoleBadge;