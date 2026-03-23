// frontend/src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HomeIcon,
  ShoppingCartIcon,
  CubeIcon,
  DocumentTextIcon,
  UsersIcon,
  ChartBarIcon,
  CogIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, onClose }) => {
  const { hasRole } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['admin', 'cashier', 'warehouse'] },
    { name: 'Point of Sale', href: '/pos', icon: ShoppingCartIcon, roles: ['admin', 'cashier'] },
    { name: 'Products', href: '/products', icon: CubeIcon, roles: ['admin', 'warehouse', 'cashier'] },
    { name: 'Inventory', href: '/inventory', icon: DocumentTextIcon, roles: ['admin', 'warehouse'] },
    { name: 'Sales', href: '/sales', icon: ChartBarIcon, roles: ['admin', 'cashier'] },
    { name: 'Users', href: '/users', icon: UsersIcon, roles: ['admin'] },
    { name: 'Reports', href: '/reports', icon: ChartBarIcon, roles: ['admin'] },
    { name: 'Settings', href: '/settings', icon: CogIcon, roles: ['admin'] },
  ];

  const filteredNavigation = navigation.filter(item =>
    item.roles.some(role => hasRole(role))
  );

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Logo area */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
            <span className="text-xl font-bold text-blue-600">FusionBooks</span>
            <button
              onClick={onClose}
              className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 lg:hidden"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3">
            <div className="space-y-1">
              {filteredNavigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`
                  }
                >
                  <item.icon
                    className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${({ isActive }) =>
                        isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-500'
                      }
                    `}
                  />
                  <span className="flex-1">{item.name}</span>
                </NavLink>
              ))}
            </div>
          </nav>

          {/* User info */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {useAuth().user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">
                  {useAuth().user?.name}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {useAuth().user?.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;