'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { DataTable, Button, StatusBadge, Select, ConfirmModal } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Driver, TableColumn } from '@/types';
import { driversApi } from '@/lib/api';

const approvalOptions = [
  { label: 'All', value: '' },
  { label: 'Approved', value: 'true' },
  { label: 'Pending', value: 'false' },
];

export default function DriversPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');
  const [approveDriver, setApproveDriver] = useState<Driver | null>(null);
  const [isApproving, setIsApproving] = useState(false);

  const fetchDrivers = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await driversApi.getAll(token, {
        search: searchQuery,
        isApproved: approvalFilter ? approvalFilter === 'true' : undefined,
      });

      if (response.success) {
        setDrivers(response.data as Driver[]);
      }
    } catch (err) {
      console.error('Failed to fetch drivers:', err);
      setError('Failed to load drivers');
      // Mock data for development
      setDrivers([
        {
          id: '1',
          userId: '1',
          vehicleType: 'Car',
          vehiclePlate: 'ABC123',
          licenseNumber: 'DL123456',
          isAvailable: true,
          isApproved: true,
          rating: 4.8,
          totalDeliveries: 156,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: '2',
          vehicleType: 'Motorcycle',
          vehiclePlate: 'XYZ789',
          licenseNumber: 'DL789012',
          isAvailable: false,
          isApproved: false,
          rating: 0,
          totalDeliveries: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          userId: '3',
          vehicleType: 'Bicycle',
          isAvailable: true,
          isApproved: true,
          rating: 4.5,
          totalDeliveries: 89,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [token, searchQuery, approvalFilter]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const handleApprove = async () => {
    if (!token || !approveDriver) return;

    setIsApproving(true);
    try {
      const response = await driversApi.approve(token, approveDriver.id);
      if (response.success) {
        setDrivers((prev) =>
          prev.map((d) =>
            d.id === approveDriver.id ? { ...d, isApproved: true } : d
          )
        );
      }
      setApproveDriver(null);
    } catch (err) {
      console.error('Failed to approve driver:', err);
      setError('Failed to approve driver');
    } finally {
      setIsApproving(false);
    }
  };

  const columns: TableColumn<Driver>[] = [
    {
      key: 'userId',
      label: 'User ID',
      sortable: true,
      render: (value) => (value as string).slice(0, 8),
    },
    {
      key: 'vehicleType',
      label: 'Vehicle',
      render: (value) => (value as string) || '-',
    },
    {
      key: 'vehiclePlate',
      label: 'Plate',
      render: (value) => (value as string) || '-',
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (value) => (value ? `${value}/5` : 'No ratings'),
    },
    {
      key: 'totalDeliveries',
      label: 'Deliveries',
      sortable: true,
    },
    {
      key: 'isAvailable',
      label: 'Availability',
      render: (value) => (
        <StatusBadge
          status={value ? 'Available' : 'Unavailable'}
          variant={value ? 'success' : 'default'}
        />
      ),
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
                setApproveDriver(row);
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
              router.push(`/drivers/${row.id}`);
            }}
          >
            View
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
            <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
            <p className="text-gray-600">Manage and approve drivers</p>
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
                placeholder="Search by name or vehicle..."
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
            <Button onClick={fetchDrivers}>Apply Filters</Button>
          </div>
        </div>

        {/* Drivers Table */}
        <DataTable
          data={drivers}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No drivers found"
          onRowClick={(driver) => router.push(`/drivers/${driver.id}`)}
        />

        {/* Approve Confirmation Modal */}
        <ConfirmModal
          isOpen={!!approveDriver}
          onClose={() => setApproveDriver(null)}
          onConfirm={handleApprove}
          title="Approve Driver"
          message={`Are you sure you want to approve this driver? They will be able to accept delivery requests.`}
          confirmText="Approve"
          variant="info"
          isLoading={isApproving}
        />
      </div>
    </AdminLayout>
  );
}
