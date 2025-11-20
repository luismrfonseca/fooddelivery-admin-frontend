'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { Button, Input, StatusBadge } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Driver } from '@/types';
import { driversApi } from '@/lib/api';

export default function DriverDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const driverId = params.id as string;

  const [driver, setDriver] = useState<Driver | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [vehicleType, setVehicleType] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    const fetchDriver = async () => {
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await driversApi.getById(token, driverId);
        if (response.success) {
          const data = response.data as Driver;
          setDriver(data);
          setVehicleType(data.vehicleType || '');
          setVehiclePlate(data.vehiclePlate || '');
          setLicenseNumber(data.licenseNumber || '');
          setIsAvailable(data.isAvailable);
          setIsApproved(data.isApproved);
        }
      } catch (err) {
        console.error('Failed to fetch driver:', err);
        setError('Failed to load driver');
        // Mock data for development
        const mockDriver: Driver = {
          id: driverId,
          userId: '1',
          vehicleType: 'Car',
          vehiclePlate: 'ABC123',
          licenseNumber: 'DL123456',
          isAvailable: true,
          isApproved: true,
          rating: 4.8,
          totalDeliveries: 156,
          currentLatitude: 40.7128,
          currentLongitude: -74.0060,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setDriver(mockDriver);
        setVehicleType(mockDriver.vehicleType || '');
        setVehiclePlate(mockDriver.vehiclePlate || '');
        setLicenseNumber(mockDriver.licenseNumber || '');
        setIsAvailable(mockDriver.isAvailable);
        setIsApproved(mockDriver.isApproved);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDriver();
  }, [token, driverId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await driversApi.update(token, driverId, {
        vehicleType: vehicleType || undefined,
        vehiclePlate: vehiclePlate || undefined,
        licenseNumber: licenseNumber || undefined,
        isAvailable,
        isApproved,
      });

      if (response.success) {
        setSuccess('Driver updated successfully');
        setDriver(response.data as Driver);
      }
    } catch (err) {
      console.error('Failed to update driver:', err);
      setError('Failed to update driver');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!token) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await driversApi.approve(token, driverId);
      if (response.success) {
        setIsApproved(true);
        setDriver((prev) => (prev ? { ...prev, isApproved: true } : null));
        setSuccess('Driver approved successfully');
      }
    } catch (err) {
      console.error('Failed to approve driver:', err);
      setError('Failed to approve driver');
    } finally {
      setIsSaving(false);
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

  if (!driver) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">Driver not found</h2>
          <Button className="mt-4" onClick={() => router.push('/drivers')}>
            Back to Drivers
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
            <h1 className="text-2xl font-bold text-gray-900">Driver Details</h1>
            <p className="text-gray-600">View and manage driver information</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push('/drivers')}>
              Back to Drivers
            </Button>
            {!isApproved && (
              <Button onClick={handleApprove} isLoading={isSaving}>
                Approve Driver
              </Button>
            )}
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
          {/* Driver Info Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    Driver #{driver.id.slice(0, 8)}
                  </h2>
                  <p className="text-gray-500">{driver.vehicleType || 'Vehicle not specified'}</p>
                  <div className="flex gap-2 mt-1">
                    <StatusBadge
                      status={driver.isApproved ? 'Approved' : 'Pending'}
                      variant={driver.isApproved ? 'success' : 'warning'}
                    />
                    <StatusBadge
                      status={driver.isAvailable ? 'Available' : 'Unavailable'}
                      variant={driver.isAvailable ? 'success' : 'default'}
                    />
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Vehicle Type"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    placeholder="e.g., Car, Motorcycle, Bicycle"
                  />
                  <Input
                    label="Vehicle Plate"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="e.g., ABC123"
                  />
                  <Input
                    label="License Number"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g., DL123456"
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <div className="flex items-center gap-4 h-10">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={isAvailable}
                          onChange={(e) => setIsAvailable(e.target.checked)}
                          className="mr-2"
                        />
                        Available
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={isApproved}
                          onChange={(e) => setIsApproved(e.target.checked)}
                          className="mr-2"
                        />
                        Approved
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push('/drivers')}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" isLoading={isSaving}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Stats & Details */}
          <div className="space-y-6">
            {/* Performance Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Performance</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Rating</dt>
                  <dd className="mt-1 text-2xl font-bold text-gray-900">
                    {driver.rating ? `${driver.rating}/5` : 'No ratings'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Total Deliveries
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-gray-900">
                    {driver.totalDeliveries}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Location */}
            {(driver.currentLatitude || driver.currentLongitude) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">Current Location</h3>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Latitude</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {driver.currentLatitude}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Longitude</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {driver.currentLongitude}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Details</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Driver ID</dt>
                  <dd className="mt-1 text-sm text-gray-900">{driver.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">User ID</dt>
                  <dd className="mt-1 text-sm text-gray-900">{driver.userId}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Created At</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(driver.createdAt).toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(driver.updatedAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
