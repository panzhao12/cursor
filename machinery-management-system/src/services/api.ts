import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import type { ApiResponse, ApiError } from '@/types'

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
const API_TIMEOUT = 30000

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = localStorage.getItem('auth_token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // Add request timestamp
        config.metadata = { startTime: new Date() }

        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        // Log request duration in development
        if (import.meta.env.DEV && response.config.metadata) {
          const duration = new Date().getTime() - response.config.metadata.startTime.getTime()
          console.log(`API Request: ${response.config.method?.toUpperCase()} ${response.config.url} (${duration}ms)`)
        }

        return response
      },
      async (error) => {
        const originalRequest = error.config

        // Handle 401 Unauthorized
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true

          try {
            // Try to refresh token
            const refreshToken = localStorage.getItem('refresh_token')
            if (refreshToken) {
              const response = await this.post('/auth/refresh', { refreshToken })
              
              if (response.data.success) {
                const authData = response.data.data as { token: string; refreshToken: string }
                const { token, refreshToken: newRefreshToken } = authData
                localStorage.setItem('auth_token', token)
                localStorage.setItem('refresh_token', newRefreshToken)
                
                // Retry original request with new token
                originalRequest.headers.Authorization = `Bearer ${token}`
                return this.client(originalRequest)
              }
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.handleAuthFailure()
          }
        }

        // Handle other errors
        const apiError: ApiError = {
          message: error.response?.data?.message || error.message || 'An error occurred',
          code: error.response?.data?.code || error.code || 'UNKNOWN_ERROR',
          details: error.response?.data?.details || {}
        }

        return Promise.reject(apiError)
      }
    )
  }

  private handleAuthFailure(): void {
    // Clear auth data
    localStorage.removeItem('auth_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_data')
    
    // Redirect to login (you might want to use router here)
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }

  // HTTP Methods
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.client.get(url, config)
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.client.post(url, data, config)
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.client.put(url, data, config)
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.client.patch(url, data, config)
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.client.delete(url, config)
  }

  // File upload method
  async uploadFile<T>(url: string, file: File, onProgress?: (progress: number) => void): Promise<AxiosResponse<ApiResponse<T>>> {
    const formData = new FormData()
    formData.append('file', file)

    return this.client.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })
  }

  // Batch requests
  async batch<T>(requests: Array<() => Promise<AxiosResponse<ApiResponse<T>>>>): Promise<AxiosResponse<ApiResponse<T>>[]> {
    return Promise.all(requests.map(request => request()))
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.get('/health')
      return response.status === 200
    } catch (error) {
      return false
    }
  }

  // Set base URL (useful for different environments)
  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL
  }

  // Set timeout
  setTimeout(timeout: number): void {
    this.client.defaults.timeout = timeout
  }
}

// AWS Configuration
export interface AWSConfig {
  region: string
  accessKeyId?: string
  secretAccessKey?: string
  sessionToken?: string
}

class AWSService {
  private config: AWSConfig

  constructor() {
    this.config = {
      region: import.meta.env.VITE_AWS_REGION || 'us-east-1',
      accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
      secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
    }
  }

  updateConfig(config: Partial<AWSConfig>): void {
    this.config = { ...this.config, ...config }
  }

  getConfig(): AWSConfig {
    return this.config
  }

  // S3 file upload helper
  async uploadToS3(file: File, key: string, bucket?: string): Promise<string> {
    // This would integrate with AWS SDK for S3 uploads
    // For now, return a mock URL
    const mockUrl = `https://${bucket || 'default-bucket'}.s3.${this.config.region}.amazonaws.com/${key}`
    
    // In production, you would:
    // 1. Get presigned URL from your backend
    // 2. Upload directly to S3
    // 3. Return the final URL
    
    return mockUrl
  }
}

// Export instances
export const apiClient = new ApiClient()
export const awsService = new AWSService()

// Add global axios defaults
declare module 'axios' {
  interface AxiosRequestConfig {
    metadata?: {
      startTime: Date
    }
    _retry?: boolean
  }
}