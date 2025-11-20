'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { DataTable, Button, StatusBadge, Select, ConfirmModal } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { User, TableColumn, UserRole } from '@/types';
import { usersApi } from '@/lib/api';

const roleOptions = [
  { label: 'All Roles', value: '' },
  { label: 'Customer', value: 'CUSTOMER' },
  { label: 'Driver', value: 'DRIVER' },
  { label: 'Admin', value: 'ADMIN' },
  { label: 'Restaurant Owner', value: 'RESTAURANT_OWNER' },
];

export default function UsersPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await usersApi.getAll(token, {
        search: searchQuery,
        role: roleFilter,
      });

      if (response.success) {
        setUsers(response.data as User[]);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Failed to load users');
      // Mock data for development
      setUsers([
        {
          id: '1',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'ADMIN',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          email: 'customer@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          role: 'CUSTOMER',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [token, searchQuery, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async () => {
    if (!token || !deleteUser) return;

    setIsDeleting(true);
    try {
      await usersApi.delete(token, deleteUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      setDeleteUser(null);
    } catch (err) {
      console.error('Failed to delete user:', err);
      setError('Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: TableColumn<User>[] = [
    {
      key: 'firstName',
      label: 'Name',
      sortable: true,
      render: (_, row) => `${row.firstName} ${row.lastName}`,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => (value as string) || '-',
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (value) => {
        const role = value as UserRole;
        const variant =
          role === 'ADMIN'
            ? 'info'
            : role === 'RESTAURANT_OWNER'
            ? 'warning'
            : role === 'DRIVER'
            ? 'success'
            : 'default';
        return <StatusBadge status={role} variant={variant} />;
      },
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
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (value) => new Date(value as string).toLocaleDateString(),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/users/${row.id}`);
            }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteUser(row);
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
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-gray-600">Manage all users in the system</p>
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
                placeholder="Search by name or email..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-48">
              <Select
                label="Role"
                options={roleOptions}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              />
            </div>
            <Button onClick={fetchUsers}>Apply Filters</Button>
          </div>
        </div>

        {/* Users Table */}
        <DataTable
          data={users}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No users found"
          onRowClick={(user) => router.push(`/users/${user.id}`)}
        />

        {/* Delete Confirmation Modal */}
        <ConfirmModal
          isOpen={!!deleteUser}
          onClose={() => setDeleteUser(null)}
          onConfirm={handleDelete}
          title="Delete User"
          message={`Are you sure you want to delete ${deleteUser?.firstName} ${deleteUser?.lastName}? This action cannot be undone.`}
          confirmText="Delete"
          isLoading={isDeleting}
        />
      </div>
    </AdminLayout>
  );
}
