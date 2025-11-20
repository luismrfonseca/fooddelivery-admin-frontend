const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

interface RequestOptions extends RequestInit {
  token?: string;
}

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  // Note: Token parameter kept for backward compatibility but not used
  // Authentication now handled via httpOnly cookies

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
    credentials: 'include', // Important: Send httpOnly cookies with requests
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || data.message || 'Request failed',
      response.status
    );
  }

  return data;
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    request<{ success: boolean; data: { user: unknown; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: (token: string) =>
    request<{ success: boolean; data: { user: unknown } }>('/auth/me', {
      token,
    }),
};

// Users API
export const usersApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; role?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.role) searchParams.set('role', params.role);
    if (params?.search) searchParams.set('search', params.search);

    return request<{ success: boolean; data: unknown[]; pagination?: unknown }>(
      `/users?${searchParams.toString()}`,
      { token }
    );
  },

  getById: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/users/${id}`, { token }),

  update: (token: string, id: string, data: unknown) =>
    request<{ success: boolean; data: unknown }>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    request<{ success: boolean }>(`/users/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Restaurants API
export const restaurantsApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; isApproved?: boolean; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.isApproved !== undefined) searchParams.set('isApproved', params.isApproved.toString());
    if (params?.search) searchParams.set('search', params.search);

    return request<{ success: boolean; data: unknown[]; pagination?: unknown }>(
      `/restaurants?${searchParams.toString()}`,
      { token }
    );
  },

  getById: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/restaurants/${id}`, { token }),

  update: (token: string, id: string, data: unknown) =>
    request<{ success: boolean; data: unknown }>(`/restaurants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  approve: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/admin/restaurants/${id}/approve`, {
      method: 'POST',
      token,
    }),

  delete: (token: string, id: string) =>
    request<{ success: boolean }>(`/restaurants/${id}`, {
      method: 'DELETE',
      token,
    }),
};

// Orders API
export const ordersApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.status) searchParams.set('status', params.status);
    if (params?.search) searchParams.set('search', params.search);

    return request<{ success: boolean; data: unknown[]; pagination?: unknown }>(
      `/orders?${searchParams.toString()}`,
      { token }
    );
  },

  getById: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/orders/${id}`, { token }),

  updateStatus: (token: string, id: string, status: string) =>
    request<{ success: boolean; data: unknown }>(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
      token,
    }),
};

// Drivers API
export const driversApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; isApproved?: boolean; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.isApproved !== undefined) searchParams.set('isApproved', params.isApproved.toString());
    if (params?.search) searchParams.set('search', params.search);

    return request<{ success: boolean; data: unknown[]; pagination?: unknown }>(
      `/drivers?${searchParams.toString()}`,
      { token }
    );
  },

  getById: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/drivers/${id}`, { token }),

  approve: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/admin/drivers/${id}/approve`, {
      method: 'POST',
      token,
    }),

  update: (token: string, id: string, data: unknown) =>
    request<{ success: boolean; data: unknown }>(`/drivers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),
};

// Deliveries API
export const deliveriesApi = {
  getAll: (token: string, params?: { page?: number; limit?: number; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.status) searchParams.set('status', params.status);

    return request<{ success: boolean; data: unknown[]; pagination?: unknown }>(
      `/deliveries?${searchParams.toString()}`,
      { token }
    );
  },

  getById: (token: string, id: string) =>
    request<{ success: boolean; data: unknown }>(`/deliveries/${id}`, { token }),
};

// Dashboard API
export const dashboardApi = {
  getStats: (token: string) =>
    request<{ success: boolean; data: unknown }>('/admin/stats', { token }),
};

export { ApiError };
