'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface OrderItem {
  id: string;
  quantity: number;
  menuItem: {
    name: string;
  };
  notes?: string;
}

interface KitchenOrder {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_PICKUP';
  type: 'IMMEDIATE' | 'PREORDER';
  serviceType: 'DELIVERY' | 'TAKEAWAY' | 'DINE_IN';
  tableNumber?: string;
  scheduledFor?: string;
  items: OrderItem[];
  specialInstructions?: string;
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
  };
}

export default function KitchenDisplayPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  const fetchOrders = async () => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

      // Fetch active orders (not delivered or cancelled)
      const statuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'];
      const promises = statuses.map(status =>
        fetch(`${API_BASE_URL}/admin/orders?status=${status}&limit=50`, {
          credentials: 'include',
        }).then(res => res.json())
      );

      const results = await Promise.all(promises);
      const allOrders = results.flatMap(result => result.data || []);

      // Sort by priority: PREPARING > CONFIRMED > PENDING > READY_FOR_PICKUP
      const sorted = allOrders.sort((a: KitchenOrder, b: KitchenOrder) => {
        const priority: Record<string, number> = {
          PREPARING: 1,
          CONFIRMED: 2,
          PENDING: 3,
          READY_FOR_PICKUP: 4,
        };
        return (priority[a.status] || 5) - (priority[b.status] || 5);
      });

      setOrders(sorted);
      setError(null);
    } catch (err) {
      setError('Failed to load orders');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchOrders, 10000);
    setRefreshInterval(interval);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update order');

      // Refresh orders
      await fetchOrders();
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'PREPARING': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'READY_FOR_PICKUP': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getServiceTypeBadge = (serviceType: string) => {
    switch (serviceType) {
      case 'DELIVERY': return <span className="px-2 py-0.5 text-xs font-medium rounded bg-blue-100 text-blue-700">🚚 Delivery</span>;
      case 'TAKEAWAY': return <span className="px-2 py-0.5 text-xs font-medium rounded bg-purple-100 text-purple-700">🛍️ Takeaway</span>;
      case 'DINE_IN': return <span className="px-2 py-0.5 text-xs font-medium rounded bg-green-100 text-green-700">🍽️ Dine-In</span>;
      default: return null;
    }
  };

  const getNextStatus = (currentStatus: string): string | null => {
    switch (currentStatus) {
      case 'PENDING': return 'CONFIRMED';
      case 'CONFIRMED': return 'PREPARING';
      case 'PREPARING': return 'READY_FOR_PICKUP';
      default: return null;
    }
  };

  const getNextStatusLabel = (currentStatus: string): string => {
    switch (currentStatus) {
      case 'PENDING': return 'Confirm';
      case 'CONFIRMED': return 'Start Preparing';
      case 'PREPARING': return 'Mark Ready';
      default: return '';
    }
  };

  const getTimeSinceOrder = (createdAt: string): string => {
    const now = new Date();
    const orderTime = new Date(createdAt);
    const diffMs = now.getTime() - orderTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours}h ${diffMins % 60}m ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading kitchen display...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kitchen Display System</h1>
          <p className="text-gray-600 mt-1">Real-time order monitoring • Auto-refresh every 10s</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchOrders}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <div className="px-4 py-2 rounded-lg bg-blue-100 text-blue-700 font-semibold">
            {orders.length} Active Orders
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
          {error}
        </div>
      )}

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border-2 border-dashed border-gray-300">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Orders</h3>
          <p className="text-gray-600">All orders are completed or no orders yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-lg border-2 p-4 hover:shadow-lg transition-shadow ${getStatusColor(order.status)}`}
            >
              {/* Order Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{order.orderNumber}</h3>
                  <p className="text-sm text-gray-600">{order.user.firstName} {order.user.lastName}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-gray-500 mb-1">{getTimeSinceOrder(order.createdAt)}</div>
                  {getServiceTypeBadge(order.serviceType)}
                </div>
              </div>

              {/* Table Number for Dine-In */}
              {order.serviceType === 'DINE_IN' && order.tableNumber && (
                <div className="mb-3 p-2 rounded bg-green-50 border border-green-200">
                  <span className="text-sm font-semibold text-green-800">Table {order.tableNumber}</span>
                </div>
              )}

              {/* Preorder Badge */}
              {order.type === 'PREORDER' && order.scheduledFor && (
                <div className="mb-3 p-2 rounded bg-purple-50 border border-purple-200 text-xs text-purple-800">
                  <span className="font-semibold">Scheduled:</span> {new Date(order.scheduledFor).toLocaleString()}
                </div>
              )}

              {/* Order Items */}
              <div className="mb-4 space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center">
                      {item.quantity}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.menuItem.name}</p>
                      {item.notes && (
                        <p className="text-xs text-orange-600 italic">Note: {item.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Special Instructions */}
              {order.specialInstructions && (
                <div className="mb-4 p-2 rounded bg-yellow-50 border border-yellow-200">
                  <p className="text-xs font-semibold text-yellow-800 mb-1">Special Instructions:</p>
                  <p className="text-xs text-yellow-900">{order.specialInstructions}</p>
                </div>
              )}

              {/* Action Button */}
              {getNextStatus(order.status) && (
                <button
                  onClick={() => {
                    const nextStatus = getNextStatus(order.status);
                    if (nextStatus) updateOrderStatus(order.id, nextStatus);
                  }}
                  className="w-full py-2.5 rounded-lg bg-gray-900 text-white font-semibold hover:bg-gray-800 transition-colors"
                >
                  {getNextStatusLabel(order.status)}
                </button>
              )}

              {order.status === 'READY_FOR_PICKUP' && (
                <div className="text-center py-2 text-sm font-semibold text-green-700">
                  ✓ Ready for {order.serviceType === 'DELIVERY' ? 'Delivery' : order.serviceType === 'TAKEAWAY' ? 'Pickup' : 'Serving'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
