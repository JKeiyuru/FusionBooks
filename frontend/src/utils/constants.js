// frontend/src/utils/constants.js
export const PRODUCT_CATEGORIES = [
  'Toys',
  'Kitchen',
  'Stationery',
  'Electronics',
  'Clothing',
  'Food',
  'Other',
];

export const USER_ROLES = [
  { value: 'admin', label: 'Administrator' },
  { value: 'cashier', label: 'Cashier' },
  { value: 'warehouse', label: 'Warehouse Manager' },
];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'mpesa', label: 'M-Pesa' },
  { value: 'card', label: 'Card' },
];

export const INVENTORY_TYPES = [
  { value: 'IN', label: 'Stock In' },
  { value: 'OUT', label: 'Stock Out' },
  { value: 'ADJUSTMENT', label: 'Adjustment' },
];

export const INVENTORY_REASONS = [
  { value: 'purchase', label: 'Purchase' },
  { value: 'sale', label: 'Sale' },
  { value: 'return', label: 'Return' },
  { value: 'damage', label: 'Damage' },
  { value: 'theft', label: 'Theft' },
  { value: 'adjustment', label: 'Adjustment' },
  { value: 'stock_take', label: 'Stock Take' },
];