import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AuthUser, LoginCredentials, RegisterData, AuthResponse } from '@/types'
import { authService } from '@/services/auth'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<AuthUser | null>(null)
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const refreshToken = ref<string | null>(localStorage.getItem('refresh_token'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const userPermissions = computed(() => user.value?.permissions || [])
  const userRoles = computed(() => user.value?.roles || [])
  const userName = computed(() => 
    user.value ? `${user.value.firstName} ${user.value.lastName}` : ''
  )

  // Actions
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await authService.login(credentials)
      
      if (response.success) {
        const authData = response.data as AuthResponse
        
        // Store tokens
        token.value = authData.token
        refreshToken.value = authData.refreshToken
        user.value = authData.user
        
        // Persist to localStorage
        localStorage.setItem('auth_token', authData.token)
        localStorage.setItem('refresh_token', authData.refreshToken)
        localStorage.setItem('user_data', JSON.stringify(authData.user))
        
        return true
      }
      
      return false
    } catch (err: any) {
      error.value = err.message || 'Login failed'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const register = async (data: RegisterData): Promise<boolean> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await authService.register(data)
      
      if (response.success) {
        const authData = response.data as AuthResponse
        
        // Store tokens
        token.value = authData.token
        refreshToken.value = authData.refreshToken
        user.value = authData.user
        
        // Persist to localStorage
        localStorage.setItem('auth_token', authData.token)
        localStorage.setItem('refresh_token', authData.refreshToken)
        localStorage.setItem('user_data', JSON.stringify(authData.user))
        
        return true
      }
      
      return false
    } catch (err: any) {
      error.value = err.message || 'Registration failed'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const logout = async (): Promise<void> => {
    try {
      if (token.value) {
        await authService.logout()
      }
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      // Clear state regardless of API call success
      user.value = null
      token.value = null
      refreshToken.value = null
      
      // Clear localStorage
      localStorage.removeItem('auth_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_data')
    }
  }

  const refreshAuthToken = async (): Promise<boolean> => {
    if (!refreshToken.value) return false
    
    try {
      const response = await authService.refreshToken(refreshToken.value)
      
      if (response.success) {
        const authData = response.data as AuthResponse
        
        token.value = authData.token
        refreshToken.value = authData.refreshToken
        
        localStorage.setItem('auth_token', authData.token)
        localStorage.setItem('refresh_token', authData.refreshToken)
        
        return true
      }
      
      return false
    } catch (err) {
      console.error('Token refresh failed:', err)
      await logout()
      return false
    }
  }

  const loadUserFromStorage = (): void => {
    try {
      const storedUser = localStorage.getItem('user_data')
      if (storedUser) {
        user.value = JSON.parse(storedUser)
      }
    } catch (err) {
      console.error('Failed to load user from storage:', err)
      localStorage.removeItem('user_data')
    }
  }

  const hasPermission = (permission: string): boolean => {
    return userPermissions.value.includes(permission)
  }

  const hasRole = (roleName: string): boolean => {
    return userRoles.value.some(role => role.name === roleName)
  }

  const hasAnyRole = (roleNames: string[]): boolean => {
    return userRoles.value.some(role => roleNames.includes(role.name))
  }

  const updateProfile = async (profileData: Partial<AuthUser>): Promise<boolean> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await authService.updateProfile(profileData)
      
      if (response.success && user.value) {
        user.value = { ...user.value, ...response.data }
        localStorage.setItem('user_data', JSON.stringify(user.value))
        return true
      }
      
      return false
    } catch (err: any) {
      error.value = err.message || 'Profile update failed'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await authService.changePassword(currentPassword, newPassword)
      return response.success
    } catch (err: any) {
      error.value = err.message || 'Password change failed'
      return false
    } finally {
      isLoading.value = false
    }
  }

  const clearError = (): void => {
    error.value = null
  }

  // Initialize user from storage on store creation
  loadUserFromStorage()

  return {
    // State
    user,
    token,
    refreshToken,
    isLoading,
    error,
    
    // Getters
    isAuthenticated,
    userPermissions,
    userRoles,
    userName,
    
    // Actions
    login,
    register,
    logout,
    refreshAuthToken,
    loadUserFromStorage,
    hasPermission,
    hasRole,
    hasAnyRole,
    updateProfile,
    changePassword,
    clearError
  }
})