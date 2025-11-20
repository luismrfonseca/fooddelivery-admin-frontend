'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { Button, Input, StatusBadge } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { Restaurant } from '@/types';
import { restaurantsApi } from '@/lib/api';

export default function RestaurantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const restaurantId = params.id as string;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cuisineType, setCuisineType] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await restaurantsApi.getById(token, restaurantId);
        if (response.success) {
          const data = response.data as Restaurant;
          setRestaurant(data);
          setName(data.name);
          setDescription(data.description || '');
          setAddress(data.address);
          setPhone(data.phone);
          setEmail(data.email || '');
          setCuisineType(data.cuisineType || '');
          setIsActive(data.isActive);
          setIsApproved(data.isApproved);
        }
      } catch (err) {
        console.error('Failed to fetch restaurant:', err);
        setError('Failed to load restaurant');
        // Mock data for development
        const mockRestaurant: Restaurant = {
          id: restaurantId,
          name: 'Pizza Palace',
          description: 'Best pizzas in town',
          address: '123 Main St',
          phone: '+1234567890',
          email: 'contact@pizza.com',
          cuisineType: 'Italian',
          rating: 4.5,
          isActive: true,
          isApproved: true,
          ownerId: '1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setRestaurant(mockRestaurant);
        setName(mockRestaurant.name);
        setDescription(mockRestaurant.description || '');
        setAddress(mockRestaurant.address);
        setPhone(mockRestaurant.phone);
        setEmail(mockRestaurant.email || '');
        setCuisineType(mockRestaurant.cuisineType || '');
        setIsActive(mockRestaurant.isActive);
        setIsApproved(mockRestaurant.isApproved);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRestaurant();
  }, [token, restaurantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await restaurantsApi.update(token, restaurantId, {
        name,
        description: description || undefined,
        address,
        phone,
        email: email || undefined,
        cuisineType: cuisineType || undefined,
        isActive,
        isApproved,
      });

      if (response.success) {
        setSuccess('Restaurant updated successfully');
        setRestaurant(response.data as Restaurant);
      }
    } catch (err) {
      console.error('Failed to update restaurant:', err);
      setError('Failed to update restaurant');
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

  if (!restaurant) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">Restaurant not found</h2>
          <Button className="mt-4" onClick={() => router.push('/restaurants')}>
            Back to Restaurants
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
            <h1 className="text-2xl font-bold text-gray-900">Edit Restaurant</h1>
            <p className="text-gray-600">Update restaurant information</p>
          </div>
          <Button variant="outline" onClick={() => router.push('/restaurants')}>
            Back to Restaurants
          </Button>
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

        {/* Restaurant Info Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-lg bg-green-600 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold">{restaurant.name}</h2>
              <p className="text-gray-500">{restaurant.cuisineType || 'Restaurant'}</p>
              <div className="flex gap-2 mt-1">
                <StatusBadge
                  status={restaurant.isApproved ? 'Approved' : 'Pending'}
                  variant={restaurant.isApproved ? 'success' : 'warning'}
                />
                <StatusBadge
                  status={restaurant.isActive ? 'Active' : 'Inactive'}
                  variant={restaurant.isActive ? 'success' : 'danger'}
                />
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Restaurant Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Cuisine Type"
                value={cuisineType}
                onChange={(e) => setCuisineType(e.target.value)}
                placeholder="e.g., Italian, Mexican, Chinese"
              />
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <Input
                label="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              <Input
                label="Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <div className="flex items-center gap-4 h-10">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="mr-2"
                    />
                    Active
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
                onClick={() => router.push('/restaurants')}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>

        {/* Restaurant Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Restaurant Details</h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Restaurant ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{restaurant.id}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Owner ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{restaurant.ownerId}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Rating</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {restaurant.rating ? `${restaurant.rating}/5` : 'No ratings yet'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Created At</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(restaurant.createdAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </AdminLayout>
  );
}
