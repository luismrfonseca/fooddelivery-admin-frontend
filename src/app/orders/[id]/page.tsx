'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { Button, StatusBadge, Select, Modal } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Order, OrderStatus } from '@/types';
import { ordersApi } from '@/lib/api';

const statusOptions = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready for Pickup', value: 'READY_FOR_PICKUP' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>('PENDING');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await ordersApi.getById(token, orderId);
        if (response.success) {
          const data = response.data as Order;
          setOrder(data);
          setNewStatus(data.status);
        }
      } catch (err) {
        console.error('Failed to fetch order:', err);
        setError('Failed to load order');
        // Mock data for development
        const mockOrder: Order = {
          id: orderId,
          userId: '1',
          restaurantId: '1',
          driverId: '1',
          status: 'PREPARING',
          totalAmount: 45.99,
          deliveryAddress: '123 Main St, City, State 12345',
          deliveryFee: 5.99,
          notes: 'Please ring the doorbell',
          items: [
            {
              id: '1',
              orderId: orderId,
              menuItemId: '1',
              quantity: 2,
              unitPrice: 12.99,
              totalPrice: 25.98,
            },
            {
              id: '2',
              orderId: orderId,
              menuItemId: '2',
              quantity: 1,
              unitPrice: 14.02,
              totalPrice: 14.02,
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setOrder(mockOrder);
        setNewStatus(mockOrder.status);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [token, orderId]);

  const handleStatusUpdate = async () => {
    if (!token || !order) return;

    setIsUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await ordersApi.updateStatus(token, orderId, newStatus);
      if (response.success) {
        setOrder({ ...order, status: newStatus });
        setSuccess('Order status updated successfully');
        setShowStatusModal(false);
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
      setError('Failed to update order status');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusVariant = (status: OrderStatus): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'CONFIRMED':
      case 'PREPARING':
        return 'info';
      case 'READY_FOR_PICKUP':
      case 'OUT_FOR_DELIVERY':
        return 'info';
      case 'DELIVERED':
        return 'success';
      case 'CANCELLED':
        return 'danger';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">Order not found</h2>
          <Button className="mt-4" onClick={() => router.push('/orders')}>
            Back to Orders
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order #{order.id.slice(0, 8)}
            </h1>
            <p className="text-gray-600">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push('/orders')}>
              Back to Orders
            </Button>
            <Button onClick={() => setShowStatusModal(true)}>
              Update Status
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-600">{success}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Order Status</h3>
              <div className="flex items-center gap-4">
                <StatusBadge
                  status={order.status}
                  variant={getStatusVariant(order.status)}
                />
                <span className="text-gray-500">
                  Last updated: {new Date(order.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Order Items</h3>
              {order.items && order.items.length > 0 ? (
                <div className="divide-y">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium">
                          {item.menuItem?.name || `Item #${item.menuItemId.slice(0, 8)}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.quantity} x ${item.unitPrice.toFixed(2)}
                        </p>
                        {item.notes && (
                          <p className="text-sm text-gray-400">{item.notes}</p>
                        )}
                      </div>
                      <p className="font-medium">
                        ${item.totalPrice.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No items found</p>
              )}
            </div>

            {/* Delivery Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Delivery Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Address</dt>
                  <dd className="mt-1 text-gray-900">{order.deliveryAddress}</dd>
                </div>
                {order.notes && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Notes</dt>
                    <dd className="mt-1 text-gray-900">{order.notes}</dd>
                  </div>
                )}
                {order.driverId && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Driver ID</dt>
                    <dd className="mt-1 text-gray-900">{order.driverId}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
              <dl className="space-y-3">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Subtotal</dt>
                  <dd className="font-medium">
                    ${(order.totalAmount - order.deliveryFee).toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Delivery Fee</dt>
                  <dd className="font-medium">${order.deliveryFee.toFixed(2)}</dd>
                </div>
                <div className="pt-3 border-t flex justify-between">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-bold text-lg">
                    ${order.totalAmount.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Customer Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Customer</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">User ID</dt>
                  <dd className="mt-1 text-gray-900">{order.userId}</dd>
                </div>
                {order.user && (
                  <>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Name</dt>
                      <dd className="mt-1 text-gray-900">
                        {order.user.firstName} {order.user.lastName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Email</dt>
                      <dd className="mt-1 text-gray-900">{order.user.email}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            {/* Restaurant Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Restaurant</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Restaurant ID</dt>
                  <dd className="mt-1 text-gray-900">{order.restaurantId}</dd>
                </div>
                {order.restaurant && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Name</dt>
                    <dd className="mt-1 text-gray-900">{order.restaurant.name}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {/* Status Update Modal */}
        <Modal
          isOpen={showStatusModal}
          onClose={() => setShowStatusModal(false)}
          title="Update Order Status"
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setShowStatusModal(false)}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button onClick={handleStatusUpdate} isLoading={isUpdating}>
                Update Status
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Select the new status for this order.
            </p>
            <Select
              label="Status"
              options={statusOptions}
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
            />
          </div>
        </Modal>
      </div>
    </AdminLayout>
  );
}
