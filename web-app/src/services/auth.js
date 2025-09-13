import { authAPI } from './api';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.token;
  }

  // Get stored token
  getToken() {
    return this.token || localStorage.getItem('token');
  }

  // Get stored refresh token
  getRefreshToken() {
    return this.refreshToken || localStorage.getItem('refreshToken');
  }

  // Set tokens
  setTokens(accessToken, refreshToken) {
    this.token = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('token', accessToken);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
  }

  // Clear tokens
  clearTokens() {
    this.token = null;
    this.refreshToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  }

  // Login user
  async login(credentials) {
    try {
      const response = await authAPI.login(credentials);
      const { accessToken, refreshToken, user } = response.data;
      
      this.setTokens(accessToken, refreshToken);
      return { user, accessToken, refreshToken };
    } catch (error) {
      throw error;
    }
  }

  // Logout user
  async logout() {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      this.clearTokens();
    }
  }

  // Refresh access token
  async refreshAccessToken() {
    try {
      const refreshToken = this.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await authAPI.refreshToken(refreshToken);
      const { accessToken, refreshToken: newRefreshToken } = response.data;
      
      this.setTokens(accessToken, newRefreshToken);
      return accessToken;
    } catch (error) {
      this.clearTokens();
      throw error;
    }
  }

  // Get user profile
  async getProfile() {
    try {
      const response = await authAPI.getProfile();
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Check if user has required role
  hasRole(user, requiredRoles) {
    if (!user || !user.role) return false;
    return requiredRoles.includes(user.role);
  }

  // Check if user can access admin features
  isAdmin(user) {
    return this.hasRole(user, ['admin', 'department_head', 'super_admin']);
  }

  // Check if user is super admin
  isSuperAdmin(user) {
    return this.hasRole(user, ['super_admin']);
  }
}

export default new AuthService();