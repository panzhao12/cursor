import { ref, reactive, readonly, computed } from 'vue'
import type { ApiConfig, ApiResponse, LoadingState } from '../types'

export function useApi(config: ApiConfig) {
  const defaultConfig: ApiConfig = {
    baseUrl: 'http://localhost:3001',
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json'
    },
    ...config
  }

  const state = reactive<LoadingState>({
    loading: false,
    error: null,
    data: null
  })

  const createUrl = (endpoint: string): string => {
    const baseUrl = defaultConfig.baseUrl.replace(/\/$/, '')
    const cleanEndpoint = endpoint.replace(/^\//, '')
    return `${baseUrl}/${cleanEndpoint}`
  }

  const handleRequest = async <T>(
    requestFn: () => Promise<Response>
  ): Promise<ApiResponse<T> | null> => {
    state.loading = true
    state.error = null

    try {
      const response = await requestFn()
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      state.data = data

      return {
        data,
        status: response.status,
        message: 'Success'
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      state.error = errorMessage
      console.error('API Error:', error)
      return null
    } finally {
      state.loading = false
    }
  }

  const get = async <T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T> | null> => {
    const url = new URL(createUrl(endpoint))
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value))
        }
      })
    }

    return handleRequest<T>(() =>
      fetch(url.toString(), {
        method: 'GET',
        headers: defaultConfig.headers
      })
    )
  }

  const post = async <T>(endpoint: string, data?: any): Promise<ApiResponse<T> | null> => {
    return handleRequest<T>(() =>
      fetch(createUrl(endpoint), {
        method: 'POST',
        headers: defaultConfig.headers,
        body: data ? JSON.stringify(data) : undefined
      })
    )
  }

  const put = async <T>(endpoint: string, data?: any): Promise<ApiResponse<T> | null> => {
    return handleRequest<T>(() =>
      fetch(createUrl(endpoint), {
        method: 'PUT',
        headers: defaultConfig.headers,
        body: data ? JSON.stringify(data) : undefined
      })
    )
  }

  const patch = async <T>(endpoint: string, data?: any): Promise<ApiResponse<T> | null> => {
    return handleRequest<T>(() =>
      fetch(createUrl(endpoint), {
        method: 'PATCH',
        headers: defaultConfig.headers,
        body: data ? JSON.stringify(data) : undefined
      })
    )
  }

  const del = async <T>(endpoint: string): Promise<ApiResponse<T> | null> => {
    return handleRequest<T>(() =>
      fetch(createUrl(endpoint), {
        method: 'DELETE',
        headers: defaultConfig.headers
      })
    )
  }

  return {
    state: readonly(state),
    get,
    post,
    put,
    patch,
    delete: del,
    isLoading: computed(() => state.loading),
    hasError: computed(() => !!state.error),
    getData: computed(() => state.data)
  }
}

// Resource-specific composable
export function useResource<T>(resourceName: string, config?: ApiConfig) {
  const api = useApi(config || { baseUrl: 'http://localhost:3001' })
  const basePath = `/api/${resourceName}`

  const list = (params?: Record<string, any>) => api.get<T[]>(basePath, params)
  const get = (id: string | number) => api.get<T>(`${basePath}/${id}`)
  const create = (data: Partial<T>) => api.post<T>(basePath, data)
  const update = (id: string | number, data: Partial<T>) => api.put<T>(`${basePath}/${id}`, data)
  const remove = (id: string | number) => api.delete(`${basePath}/${id}`)

  return {
    state: api.state,
    list,
    get,
    create,
    update,
    delete: remove,
    isLoading: api.isLoading,
    hasError: api.hasError,
    getData: api.getData
  }
}