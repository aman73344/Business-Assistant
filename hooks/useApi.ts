import { useState, useCallback } from 'react'
import { apiCache } from '@/lib/cache'

export interface ApiError {
  message: string
  status?: number
}

interface FetchOptions extends RequestInit {
  params?: Record<string, any>
  cacheTTL?: number
  useCache?: boolean
}

export function useApi<T>() {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const request = useCallback(
    async (endpoint: string, options: FetchOptions = {}): Promise<T | null> => {
      const { useCache = true, cacheTTL = 300, ...fetchOptions } = options

      // Check cache for GET requests
      if (useCache && (fetchOptions.method === 'GET' || !fetchOptions.method)) {
        const cached = apiCache.get<T>(endpoint)
        if (cached) {
          setData(cached)
          setError(null)
          return cached
        }
      }

      setIsLoading(true)
      setError(null)

      try {
        const url = new URL(endpoint, typeof window !== 'undefined' ? window.location.origin : '')

        // Add query params
        if (options.params) {
          Object.entries(options.params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              url.searchParams.append(key, String(value))
            }
          })
        }

        // Add auth token if available
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
        const headers = {
          'Content-Type': 'application/json',
          ...options.headers,
        }

        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        const response = await fetch(url.toString(), {
          ...options,
          headers,
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw {
            message: errorData.error || 'Request failed',
            status: response.status,
          }
        }

        const responseData = await response.json()
        const result = responseData.data || responseData

        // Cache successful GET requests
        if (useCache && (fetchOptions.method === 'GET' || !fetchOptions.method)) {
          apiCache.set(endpoint, result, cacheTTL)
        }

        setData(result)
        return result
      } catch (err: any) {
        const apiError: ApiError = {
          message: err.message || 'An error occurred',
          status: err.status,
        }
        setError(apiError)
        return null
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const get = useCallback(
    (endpoint: string, options?: FetchOptions) =>
      request(endpoint, { ...options, method: 'GET' }),
    [request]
  )

  const post = useCallback(
    (endpoint: string, body?: any, options?: FetchOptions) =>
      request(endpoint, {
        ...options,
        method: 'POST',
        body: JSON.stringify(body),
      }),
    [request]
  )

  const put = useCallback(
    (endpoint: string, body?: any, options?: FetchOptions) =>
      request(endpoint, {
        ...options,
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    [request]
  )

  const delete_ = useCallback(
    (endpoint: string, options?: FetchOptions) =>
      request(endpoint, { ...options, method: 'DELETE' }),
    [request]
  )

  return {
    data,
    error,
    isLoading,
    request,
    get,
    post,
    put,
    delete: delete_,
  }
}

// Specific hooks for each resource
export function useProducts() {
  const api = useApi()

  return {
    ...api,
    list: (params?: any) => api.get('/api/products', { params }),
    get: (id: string) => api.get(`/api/products/${id}`),
    create: (data: any) => api.post('/api/products', data),
    update: (id: string, data: any) => api.put(`/api/products/${id}`, data),
    delete: (id: string) => api.delete(`/api/products/${id}`),
  }
}

export function useSales() {
  const api = useApi()

  return {
    ...api,
    list: (params?: any) => api.get('/api/sales', { params }),
    get: (id: string) => api.get(`/api/sales/${id}`),
    create: (data: any) => api.post('/api/sales', data),
    delete: (id: string) => api.delete(`/api/sales/${id}`),
  }
}

export function useDashboard() {
  const api = useApi()

  return {
    ...api,
    metrics: () => api.get('/api/dashboard/metrics'),
  }
}

export function useReports() {
  const api = useApi()

  return {
    ...api,
    summary: (params?: any) => api.get('/api/reports/summary', { params }),
    breakdown: (params?: any) => api.get('/api/reports/breakdown', { params }),
  }
}

export function useSettings() {
  const api = useApi()

  return {
    ...api,
    get: () => api.get('/api/settings'),
    update: (data: any) => api.put('/api/settings', data),
  }
}
