import apiClient from './api/client';
import { AuthState, LoginForm, User } from '@/types';
import { STORAGE_KEYS } from '@/constants';

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterForm {
  email: string;
  password: string;
  name: string;
  role?: 'operator' | 'manager' | 'admin';
}

// Development test user
const DEV_USER: User = {
  id: '1',
  email: 'admin@opaloka.com',
  name: 'Admin User',
  role: 'admin',
  status: 'active',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

class AuthService {
  // Development login method for testing
  async devLogin(credentials: LoginForm): Promise<LoginResponse> {
    console.log('AuthService: Development login with:', credentials.email);

    // Try to login with the backend first
    try {
      const response = await apiClient.post('/auth/login', credentials);
      console.log('AuthService: Backend login successful');
      const { token, user } = response.data;

      // Store token and user in localStorage
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      return { token, user };
    } catch (error) {
      console.log('AuthService: Backend login failed, using fallback');

      // For development purposes, accept any email/password combination
      // In production, this should be removed
      const token = 'dev-token-' + Date.now();
      const user = DEV_USER;

      // Store token and user in localStorage
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      console.log('AuthService: Development login successful');
      return { token, user };
    }
  }

  // Login user
  async loginUser(credentials: LoginForm): Promise<LoginResponse> {
    console.log('AuthService: Attempting login with:', credentials.email);
    try {
      const response = await apiClient.post('/auth/login', credentials);
      console.log('AuthService: Login response received');
      const { token, user } = response.data;

      // Store token and user in localStorage
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      console.log('AuthService: Login successful, token and user stored');
      console.log('AuthService: Token stored:', token ? 'YES' : 'NO');
      console.log('AuthService: User stored:', user ? 'YES' : 'NO');
      return { token, user };
    } catch (error: any) {
      console.error('AuthService: Login error:', error);
      console.error('AuthService: Error details:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });

      // Only fall back to development login if it's a network error or 404
      // Don't fall back on 401 (unauthorized) as that means the backend is working
      if (error.message?.includes('Network error') ||
        error.response?.status === 404 ||
        error.message?.includes('Failed to fetch')) {
        console.log('AuthService: Backend not available, using development login');
        return this.devLogin(credentials);
      }

      throw error;
    }
  }

  // Register user
  async registerUser(userData: RegisterForm): Promise<LoginResponse> {
    try {
      const response = await apiClient.post('/auth/register', userData);
      const { token, user } = response.data;

      // Store token and user in localStorage
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      return { token, user };
    } catch (error: any) {
      throw error;
    }
  }

  // Logout user
  async logoutUser(): Promise<void> {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  }

  // Logout (clear local storage)
  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  }

  // Get current user from localStorage
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      return null;
    }
  }

  // Get token from localStorage
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Get initial auth state
  getInitialAuthState(): AuthState {
    const user = this.getCurrentUser();
    const token = this.getToken();

    return {
      user,
      token,
      isAuthenticated: !!(user && token),
      loading: false,
      error: null,
    };
  }

  // Refresh token
  async refreshToken(): Promise<string | null> {
    try {
      const response = await apiClient.post('/auth/refresh');
      const { token } = response.data;

      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      return token;
    } catch (error) {
      this.logout();
      return null;
    }
  }

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    await apiClient.post('/api/v1/auth/forgot-password', { email });
  }

  // Reset password
  async resetPassword(token: string, password: string): Promise<void> {
    await apiClient.post('/api/v1/auth/reset-password', { token, password });
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.put('/api/v1/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  }

  // Update profile
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await apiClient.put('/api/v1/auth/profile', userData);
    const updatedUser = response.data;

    // Update user in localStorage
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));

    return updatedUser;
  }
}

export default new AuthService(); 