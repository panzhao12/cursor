import type { 
  LoginCredentials, 
  RegisterData, 
  AuthResponse, 
  AuthUser, 
  ApiResponse 
} from '@/types'
import { apiClient } from './api'

class AuthService {
  private readonly endpoints = {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    profile: '/auth/profile',
    changePassword: '/auth/change-password'
  }

  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    try {
      // For development, use mock data
      if (import.meta.env.DEV && credentials.email === 'admin@machinery.com' && credentials.password === 'admin123') {
        const mockResponse: AuthResponse = {
          user: {
            id: '1',
            email: 'admin@machinery.com',
            firstName: 'Admin',
            lastName: 'User',
            avatar: '',
            roles: [
              {
                id: '1',
                name: 'Super Admin',
                description: 'Full system access',
                permissions: [],
                isSystem: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              }
            ],
            permissions: ['*'],
            companyId: '1'
          },
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          expiresIn: 3600
        }

        return {
          data: mockResponse,
          success: true,
          message: 'Login successful'
        }
      }

      const response = await apiClient.post<AuthResponse>(this.endpoints.login, credentials)
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed')
    }
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiClient.post<AuthResponse>(this.endpoints.register, data)
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed')
    }
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post(this.endpoints.logout)
    } catch (error) {
      // Ignore logout errors - we'll clear local state anyway
      console.warn('Logout API call failed:', error)
    }
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiClient.post<AuthResponse>(this.endpoints.refresh, {
        refreshToken
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Token refresh failed')
    }
  }

  async getProfile(): Promise<ApiResponse<AuthUser>> {
    try {
      const response = await apiClient.get<AuthUser>(this.endpoints.profile)
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch profile')
    }
  }

  async updateProfile(profileData: Partial<AuthUser>): Promise<ApiResponse<AuthUser>> {
    try {
      const response = await apiClient.put<AuthUser>(this.endpoints.profile, profileData)
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Profile update failed')
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>(this.endpoints.changePassword, {
        currentPassword,
        newPassword
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Password change failed')
    }
  }

  async forgotPassword(email: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/forgot-password', { email })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Password reset request failed')
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/reset-password', {
        token,
        newPassword
      })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Password reset failed')
    }
  }

  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/verify-email', { token })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Email verification failed')
    }
  }

  async resendVerification(email: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.post<void>('/auth/resend-verification', { email })
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to resend verification email')
    }
  }
}

export const authService = new AuthService()