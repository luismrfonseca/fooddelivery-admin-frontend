// User Types
export type UserRole = 'CUSTOMER' | 'DRIVER' | 'ADMIN' | 'RESTAURANT_OWNER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface AuthResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    user: User;
    token: string;
  };
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Restaurant Types
export interface Restaurant {
  id: string;
  name: string;
  description?: string;
  address: string;
  phone: string;
  email?: string;
  cuisineType?: string;
  rating?: number;
  isActive: boolean;
  isApproved: boolean;
  ownerId: string;
  owner?: User;
  createdAt: string;
  updatedAt: string;
}

// Menu Types
export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  restaurantId: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: string;
  category?: MenuCategory;
  isAvailable: boolean;
  preparationTime?: number;
  createdAt: string;
  updatedAt: string;
}

// Order Types
export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  menuItem?: MenuItem;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  restaurantId: string;
  restaurant?: Restaurant;
  driverId?: string;
  driver?: Driver;
  status: OrderStatus;
  totalAmount: number;
  deliveryAddress: string;
  deliveryFee: number;
  notes?: string;
  items?: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

// Driver Types
export interface Driver {
  id: string;
  userId: string;
  user?: User;
  vehicleType?: string;
  vehiclePlate?: string;
  licenseNumber?: string;
  isAvailable: boolean;
  isApproved: boolean;
  currentLatitude?: number;
  currentLongitude?: number;
  rating?: number;
  totalDeliveries: number;
  createdAt: string;
  updatedAt: string;
}

// Delivery Types
export type DeliveryStatus =
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED';

export interface Delivery {
  id: string;
  orderId: string;
  order?: Order;
  driverId: string;
  driver?: Driver;
  status: DeliveryStatus;
  pickupTime?: string;
  deliveryTime?: string;
  estimatedDeliveryTime?: string;
  createdAt: string;
  updatedAt: string;
}

// Payment Types
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface Payment {
  id: string;
  orderId: string;
  order?: Order;
  amount: number;
  status: PaymentStatus;
  paymentMethod: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard Stats (matches backend AdminStatsResponseDto)
export interface OrderStats {
  total: number;
  pending: number;
  inProgress: number;
  delivered: number;
  cancelled: number;
}

export interface RevenueStats {
  totalRevenue: number;
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  platformFees: number;
}

export interface UserStats {
  totalUsers: number;
  customers: number;
  restaurantOwners: number;
  drivers: number;
  admins: number;
  newUsersThisMonth: number;
}

export interface RestaurantStats {
  total: number;
  active: number;
  pendingApproval: number;
}

export interface DriverStats {
  total: number;
  available: number;
  busy: number;
  offline: number;
  pendingVerification: number;
}

export interface DashboardStats {
  orders: OrderStats;
  revenue: RevenueStats;
  users: UserStats;
  restaurants: RestaurantStats;
  drivers: DriverStats;
}

// Legacy simplified stats (for backward compatibility)
export interface SimpleDashboardStats {
  totalUsers: number;
  totalRestaurants: number;
  totalOrders: number;
  totalDrivers: number;
  pendingApprovals: number;
  activeDeliveries: number;
  revenueToday: number;
  ordersToday: number;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface UserFormData {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
}

export interface RestaurantFormData {
  name: string;
  description?: string;
  address: string;
  phone: string;
  email?: string;
  cuisineType?: string;
  isActive: boolean;
  isApproved: boolean;
}

// Table Column Definition
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => React.ReactNode;
}

// Filter Options
export interface FilterOption {
  label: string;
  value: string;
}
