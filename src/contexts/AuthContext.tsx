'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { User, AuthContextType } from '@/types';
import { authApi, ApiError } from '@/lib/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null); // Keep for backward compatibility
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status by calling the backend
  // The backend will verify the httpOnly cookie
  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        credentials: 'include', // Send httpOnly cookie
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data?.user) {
          const userData = data.data.user as User;

          // Verify user has ADMIN role
          if (userData.role !== 'ADMIN') {
            setUser(null);
            setToken(null);
            return;
          }

          setUser(userData);
          setToken('present'); // Dummy value for backward compatibility
        } else {
          setUser(null);
          setToken(null);
        }
      } else {
        setUser(null);
        setToken(null);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login function
  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const response = await authApi.login(email, password);

        if (response.success && response.data) {
          const userData = response.data.user as User;

          // Check if user has ADMIN role
          if (userData.role !== 'ADMIN') {
            throw new Error('Access denied. Admin privileges required.');
          }

          // Set user data (token is now in httpOnly cookie)
          setUser(userData);
          setToken('present'); // Dummy value for backward compatibility

          // Redirect to dashboard
          router.push('/dashboard');
        } else {
          throw new Error('Login failed');
        }
      } catch (error) {
        setUser(null);
        setToken(null);

        if (error instanceof ApiError) {
          throw new Error(error.message);
        }
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  // Logout function
  const logout = useCallback(async () => {
    try {
      // Call backend logout endpoint to clear the cookie
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Clear local state
    setUser(null);
    setToken(null);
    router.push('/login');
  }, [router]);

  // Initialize auth state on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
