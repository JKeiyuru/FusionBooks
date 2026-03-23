// frontend/src/hooks/usePermissions.js
import { useAuth } from './useAuth';

const permissions = {
  admin: {
    can: ['view_dashboard', 'manage_users', 'manage_products', 'manage_inventory', 'view_reports', 'manage_sales', 'manage_suppliers'],
    cannot: [],
  },
  cashier: {
    can: ['view_dashboard', 'manage_sales', 'view_products'],
    cannot: ['manage_users', 'manage_inventory', 'view_reports', 'manage_suppliers'],
  },
  warehouse: {
    can: ['view_dashboard', 'manage_inventory', 'view_products', 'manage_products'],
    cannot: ['manage_users', 'manage_sales', 'view_reports'],
  },
};

export const usePermissions = () => {
  const { user } = useAuth();

  const hasPermission = (permission) => {
    if (!user) return false;
    const userPermissions = permissions[user.role];
    return userPermissions?.can.includes(permission) || false;
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (typeof roles === 'string') return user.role === roles;
    return roles.includes(user.role);
  };

  const isAdmin = () => user?.role === 'admin';
  const isCashier = () => user?.role === 'cashier';
  const isWarehouse = () => user?.role === 'warehouse';

  return {
    hasPermission,
    hasRole,
    isAdmin,
    isCashier,
    isWarehouse,
    userRole: user?.role,
  };
};

export default usePermissions;