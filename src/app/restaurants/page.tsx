'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { DataTable, Button, StatusBadge, Select, ConfirmModal } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Restaurant, TableColumn } from '@/types';
import { restaurantsApi } from '@/lib/api';

const approvalOptions = [
  { label: 'All', value: '' },
  { label: 'Approved', value: 'true' },
  { label: 'Pending', value: 'false' },
];

export default function RestaurantsPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [deleteRestaurant, setDeleteRestaurant] = useState<Restaurant | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [approveRestaurant, setApproveRestaurant] = useState<Restaurant | null>(null);
  const [isApproving, setIsApproving] = useState(false);

  const fetchRestaurants = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await restaurantsApi.getAll(token, {
        search: searchQuery,
        isApproved: approvalFilter ? approvalFilter === 'true' : undefined,
      });

      if (response.success) {
        setRestaurants(response.data as Restaurant[]);
      }
    } catch (err) {
      console.error('Failed to fetch restaurants:', err);
      setError('Failed to load restaurants');
      // Mock data for development
      setRestaurants([
        {
          id: '1',
          name: 'Pizza Palace',
          description: 'Best pizzas in town',
          address: '123 Main St',
          phone: '+1234567890',
          cuisineType: 'Italian',
          rating: 4.5,
          isActive: true,
          isApproved: true,
          ownerId: '1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Burger Joint',
          description: 'Delicious burgers',
          address: '456 Oak Ave',
          phone: '+0987654321',
          cuisineType: 'American',
          rating: 4.2,
          isActive: true,
          isApproved: false,
          ownerId: '2',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [token, searchQuery, approvalFilter]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleDelete = async () => {
    if (!token || !deleteRestaurant) return;

    setIsDeleting(true);
    try {
      await restaurantsApi.delete(token, deleteRestaurant.id);
      setRestaurants((prev) => prev.filter((r) => r.id !== deleteRestaurant.id));
      setDeleteRestaurant(null);
    } catch (err) {
      console.error('Failed to delete restaurant:', err);
      setError('Failed to delete restaurant');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleApprove = async () => {
    if (!token || !approveRestaurant) return;

    setIsApproving(true);
    try {
      const response = await restaurantsApi.approve(token, approveRestaurant.id);
      if (response.success) {
        setRestaurants((prev) =>
          prev.map((r) =>
            r.id === approveRestaurant.id ? { ...r, isApproved: true } : r
          )
        );
      }
      setApproveRestaurant(null);
    } catch (err) {
      console.error('Failed to approve restaurant:', err);
      setError('Failed to approve restaurant');
    } finally {
      setIsApproving(false);
    }
  };

  const columns: TableColumn<Restaurant>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
    },
    {
      key: 'cuisineType',
      label: 'Cuisine',
      render: (value) => (value as string) || '-',
    },
    {
      key: 'address',
      label: 'Address',
    },
    {
      key: 'phone',
      label: 'Phone',
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (value) => (value ? `${value}/5` : '-'),
    },
    {
      key: 'isApproved',
      label: 'Approval',
      render: (value) => (
        <StatusBadge
          status={value ? 'Approved' : 'Pending'}
          variant={value ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (value) => (
        <StatusBadge
          status={value ? 'Active' : 'Inactive'}
          variant={value ? 'success' : 'danger'}
        />
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-2">
          {!row.isApproved && (
            <Button
              size="sm"
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                setApproveRestaurant(row);
              }}
            >
              Approve
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/restaurants/${row.id}`);
            }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteRestaurant(row);
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
            <p className="text-gray-600">Manage and approve restaurants</p>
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
                placeholder="Search by name or address..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-48">
              <Select
                label="Approval Status"
                options={approvalOptions}
                value={approvalFilter}
                onChange={(e) => setApprovalFilter(e.target.value)}
              />
            </div>
            <Button onClick={fetchRestaurants}>Apply Filters</Button>
          </div>
        </div>

        {/* Restaurants Table */}
        <DataTable
          data={restaurants}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No restaurants found"
          onRowClick={(restaurant) => router.push(`/restaurants/${restaurant.id}`)}
        />

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={!!deleteRestaurant}
          onClose={() => setDeleteRestaurant(null)}
          onConfirm={handleDelete}
          title="Delete Restaurant"
          message={`Are you sure you want to delete ${deleteRestaurant?.name}? This action cannot be undone.`}
          confirmText="Delete"
          isLoading={isDeleting}
        />

        {/* Approve Confirmation Modal */}
        <ConfirmModal
          isOpen={!!approveRestaurant}
          onClose={() => setApproveRestaurant(null)}
          onConfirm={handleApprove}
          title="Approve Restaurant"
          message={`Are you sure you want to approve ${approveRestaurant?.name}? This will allow them to receive orders.`}
          confirmText="Approve"
          variant="info"
          isLoading={isApproving}
        />
      </div>
    </AdminLayout>
  );
}
