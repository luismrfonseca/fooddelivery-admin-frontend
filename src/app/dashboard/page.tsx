'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminLayout } from '@/components/layout';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardStats } from '@/types';
import { dashboardApi } from '@/lib/api';
import { RevenueChart } from '@/components/charts/RevenueChart';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
}

function StatCard({ title, value, icon, trend, color }: StatCardProps) {
  const colorStyles = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <p
              className={`mt-1 text-sm ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {trend.isPositive ? '+' : ''}
              {trend.value}% from last week
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorStyles[color]}`}>
          <div className="text-white">{icon}</div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Chart data
  const [revenueData, setRevenueData] = useState<Array<Record<string, any>>>([]);
  const [orderStatusData, setOrderStatusData] = useState<Array<Record<string, any>>>([]);
  const [topRestaurantsData, setTopRestaurantsData] = useState<Array<Record<string, any>>>([]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!token) return;

      try {
        const response = await dashboardApi.getStats(token);
        if (response.success) {
          setStats(response.data as DashboardStats);
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
        // Use mock data if API not available
        setStats({
          orders: {
            total: 0,
            pending: 0,
            inProgress: 0,
            delivered: 0,
            cancelled: 0,
          },
          revenue: {
            totalRevenue: 0,
            todayRevenue: 0,
            weekRevenue: 0,
            monthRevenue: 0,
            platformFees: 0,
          },
          users: {
            totalUsers: 0,
            customers: 0,
            restaurantOwners: 0,
            drivers: 0,
            admins: 0,
            newUsersThisMonth: 0,
          },
          restaurants: {
            total: 0,
            active: 0,
            pendingApproval: 0,
          },
          drivers: {
            total: 0,
            available: 0,
            busy: 0,
            offline: 0,
            pendingVerification: 0,
          },
        });
        setError('Using mock data - API endpoint not available');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
    fetchChartData();
  }, [token]);

  const fetchChartData = async () => {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

    try {
      // Fetch orders for revenue chart (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split('T')[0];
      });

      const ordersPromise = fetch(`${API_BASE_URL}/admin/orders?limit=1000`, {
        credentials: 'include',
      }).then(res => res.json());

      const restaurantsPromise = fetch(`${API_BASE_URL}/admin/restaurants?limit=100`, {
        credentials: 'include',
      }).then(res => res.json());

      const [ordersData, restaurantsData] = await Promise.all([ordersPromise, restaurantsPromise]);

      // Process revenue data by day
      const revenueByDay = last7Days.map(date => {
        const dayOrders = (ordersData.data || []).filter((order: any) => {
          const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
          return orderDate === date && (order.status === 'DELIVERED' || order.status === 'COMPLETED');
        });

        const revenue = dayOrders.reduce((sum: number, order: any) => sum + Number(order.total || 0), 0);

        return {
          name: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          revenue: Math.round(revenue * 100) / 100,
          orders: dayOrders.length,
        };
      });

      setRevenueData(revenueByDay);

      // Process order status data
      const statusCounts: Record<string, number> = {};
      (ordersData.data || []).forEach((order: any) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
      });

      const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({
        name: status.replace('_', ' '),
        value: count,
      }));

      setOrderStatusData(ordersByStatus);

      // Process top restaurants data
      const restaurantOrders: Record<string, { count: number; revenue: number; name: string }> = {};
      (ordersData.data || []).forEach((order: any) => {
        if (!restaurantOrders[order.restaurantId]) {
          restaurantOrders[order.restaurantId] = {
            count: 0,
            revenue: 0,
            name: order.restaurant?.name || 'Unknown',
          };
        }
        restaurantOrders[order.restaurantId].count++;
        restaurantOrders[order.restaurantId].revenue += Number(order.total || 0);
      });

      const topRestaurants = Object.values(restaurantOrders)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)
        .map(r => ({
          name: r.name,
          revenue: Math.round(r.revenue * 100) / 100,
          orders: r.count,
        }));

      setTopRestaurantsData(topRestaurants);
    } catch (err) {
      console.error('Failed to fetch chart data:', err);
      // Use mock data
      setRevenueData([
        { name: 'Mon', revenue: 1200, orders: 45 },
        { name: 'Tue', revenue: 1500, orders: 52 },
        { name: 'Wed', revenue: 1800, orders: 61 },
        { name: 'Thu', revenue: 1600, orders: 58 },
        { name: 'Fri', revenue: 2100, orders: 72 },
        { name: 'Sat', revenue: 2400, orders: 85 },
        { name: 'Sun', revenue: 2200, orders: 78 },
      ]);

      setOrderStatusData([
        { name: 'Delivered', value: 120 },
        { name: 'In Progress', value: 35 },
        { name: 'Pending', value: 12 },
        { name: 'Cancelled', value: 8 },
      ]);

      setTopRestaurantsData([
        { name: 'Pizza Palace', revenue: 5400, orders: 180 },
        { name: 'Burger Barn', revenue: 4200, orders: 145 },
        { name: 'Sushi Station', revenue: 3800, orders: 98 },
        { name: 'Taco Town', revenue: 3200, orders: 125 },
        { name: 'Pasta Paradise', revenue: 2900, orders: 89 },
      ]);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome to the admin panel</p>
        </div>

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-700">{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="h-8 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={stats?.users?.totalUsers || 0}
              color="blue"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              }
            />

            <StatCard
              title="Total Restaurants"
              value={stats?.restaurants?.total || 0}
              color="green"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
            />

            <StatCard
              title="Total Orders"
              value={stats?.orders?.total || 0}
              color="purple"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              }
            />

            <StatCard
              title="Total Drivers"
              value={stats?.drivers?.total || 0}
              color="indigo"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              }
            />

            <StatCard
              title="Pending Approvals"
              value={(stats?.restaurants?.pendingApproval || 0) + (stats?.drivers?.pendingVerification || 0)}
              color="yellow"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />

            <StatCard
              title="Active Deliveries"
              value={stats?.orders?.inProgress || 0}
              color="blue"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />

            <StatCard
              title="Revenue Today"
              value={`$${(stats?.revenue?.todayRevenue || 0).toFixed(2)}`}
              color="green"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />

            <StatCard
              title="Orders Pending"
              value={stats?.orders?.pending || 0}
              color="purple"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              }
            />
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/users"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span className="font-medium">Manage Users</span>
            </Link>
            <Link
              href="/restaurants"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">Approve Restaurants</span>
            </Link>
            <Link
              href="/orders"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="font-medium">View Orders</span>
            </Link>
            <Link
              href="/drivers"
              className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">Approve Drivers</span>
            </Link>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <RevenueChart
            data={revenueData}
            type="line"
            xAxisKey="name"
            dataKey="revenue"
            additionalDataKeys={[
              { key: 'orders', color: '#10B981', label: 'Orders' }
            ]}
            title="Revenue & Orders (Last 7 Days)"
            height={350}
            valueFormatter={(value) => value > 100 ? `$${value.toLocaleString()}` : `${value}`}
          />

          {/* Order Status Distribution */}
          <RevenueChart
            data={orderStatusData}
            type="pie"
            dataKey="value"
            title="Order Status Distribution"
            height={350}
            valueFormatter={(value) => `${value} orders`}
          />
        </div>

        {/* Top Restaurants */}
        <RevenueChart
          data={topRestaurantsData}
          type="bar"
          xAxisKey="name"
          dataKey="revenue"
          title="Top 5 Restaurants by Revenue"
          height={350}
          colors={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']}
        />
      </div>
    </AdminLayout>
  );
}
