'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { Button, Input, Select, StatusBadge } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { User, UserRole } from '@/types';
import { usersApi } from '@/lib/api';

const roleOptions = [
  { label: 'Customer', value: 'CUSTOMER' },
  { label: 'Driver', value: 'DRIVER' },
  { label: 'Admin', value: 'ADMIN' },
  { label: 'Restaurant Owner', value: 'RESTAURANT_OWNER' },
];

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const userId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await usersApi.getById(token, userId);
        if (response.success) {
          const userData = response.data as User;
          setUser(userData);
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
          setEmail(userData.email);
          setPhone(userData.phone || '');
          setRole(userData.role);
          setIsActive(userData.isActive);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
        setError('Failed to load user');
        // Mock data for development
        const mockUser: User = {
          id: userId,
          email: 'user@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          role: 'CUSTOMER',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setUser(mockUser);
        setFirstName(mockUser.firstName);
        setLastName(mockUser.lastName);
        setEmail(mockUser.email);
        setPhone(mockUser.phone || '');
        setRole(mockUser.role);
        setIsActive(mockUser.isActive);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [token, userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await usersApi.update(token, userId, {
        firstName,
        lastName,
        email,
        phone: phone || undefined,
        role,
        isActive,
      });

      if (response.success) {
        setSuccess('User updated successfully');
        setUser(response.data as User);
      }
    } catch (err) {
      console.error('Failed to update user:', err);
      setError('Failed to update user');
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

  if (!user) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">User not found</h2>
          <Button className="mt-4" onClick={() => router.push('/users')}>
            Back to Users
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
            <h1 className="text-2xl font-bold text-gray-900">Edit User</h1>
            <p className="text-gray-600">
              Update user information and permissions
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/users')}>
            Back to Users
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

        {/* User Info Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {user.firstName[0]}
                {user.lastName[0]}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-gray-500">{user.email}</p>
              <div className="mt-1">
                <StatusBadge
                  status={user.isActive ? 'Active' : 'Inactive'}
                  variant={user.isActive ? 'success' : 'danger'}
                />
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Select
                label="Role"
                options={roleOptions}
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <div className="flex items-center gap-4 h-10">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="status"
                      checked={isActive}
                      onChange={() => setIsActive(true)}
                      className="mr-2"
                    />
                    Active
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="status"
                      checked={!isActive}
                      onChange={() => setIsActive(false)}
                      className="mr-2"
                    />
                    Inactive
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/users')}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>

        {/* User Activity */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">User Details</h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">User ID</dt>
              <dd className="mt-1 text-sm text-gray-900">{user.id}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Created At</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(user.createdAt).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(user.updatedAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </AdminLayout>
  );
}
