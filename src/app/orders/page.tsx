'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { DataTable, Button, StatusBadge, Select } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Order, TableColumn, OrderStatus } from '@/types';
import { ordersApi } from '@/lib/api';

const statusOptions = [
  { label: 'All Status', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready for Pickup', value: 'READY_FOR_PICKUP' },
  { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function OrdersPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await ordersApi.getAll(token, {
        search: searchQuery,
        status: statusFilter,
      });

      if (response.success) {
        setOrders(response.data as Order[]);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError('Failed to load orders');
      // Mock data for development
      setOrders([
        {
          id: '1',
          userId: '1',
          restaurantId: '1',
          status: 'PENDING',
          totalAmount: 45.99,
          deliveryAddress: '123 Main St, City',
          deliveryFee: 5.99,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: '2',
          restaurantId: '2',
          driverId: '1',
          status: 'OUT_FOR_DELIVERY',
          totalAmount: 32.50,
          deliveryAddress: '456 Oak Ave, Town',
          deliveryFee: 4.99,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          userId: '3',
          restaurantId: '1',
          driverId: '2',
          status: 'DELIVERED',
          totalAmount: 28.75,
          deliveryAddress: '789 Pine Rd, Village',
          deliveryFee: 3.99,
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [token, searchQuery, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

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

  const columns: TableColumn<Order>[] = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (value) => `#${(value as string).slice(0, 8)}`,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <StatusBadge
          status={value as string}
          variant={getStatusVariant(value as OrderStatus)}
        />
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      sortable: true,
      render: (value) => `$${(value as number).toFixed(2)}`,
    },
    {
      key: 'deliveryFee',
      label: 'Delivery Fee',
      render: (value) => `$${(value as number).toFixed(2)}`,
    },
    {
      key: 'deliveryAddress',
      label: 'Delivery Address',
      render: (value) => {
        const addr = value as string;
        return addr.length > 30 ? `${addr.slice(0, 30)}...` : addr;
      },
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (value) => new Date(value as string).toLocaleString(),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/orders/${row.id}`);
          }}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
            <p className="text-gray-600">View and manage all orders</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-48">
              <Select
                label="Status"
                options={statusOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
            <Button onClick={fetchOrders}>Apply Filters</Button>
          </div>
        </div>

        {/* Orders Table */}
        <DataTable
          data={orders}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No orders found"
          onRowClick={(order) => router.push(`/orders/${order.id}`)}
        />
      </div>
    </AdminLayout>
  );
}
