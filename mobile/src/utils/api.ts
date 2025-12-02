import { authService } from '../services/authService'

/**
 * Get the authenticated API client instance
 * This client automatically handles token attachment and refresh
 */
export const getApiClient = () => {
  return authService.getApiClient()
}

/**
 * Make an authenticated API request
 * Automatically handles token refresh on 401 errors
 */
export const apiRequest = async <T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  url: string,
  data?: any
): Promise<T> => {
  const client = getApiClient()
  
  try {
    const response = await client.request<T>({
      method,
      url,
      data,
    })
    return response.data
  } catch (error: any) {
    throw error
  }
}

// Convenience methods
export const api = {
  get: <T = any>(url: string) => apiRequest<T>('GET', url),
  post: <T = any>(url: string, data?: any) => apiRequest<T>('POST', url, data),
  put: <T = any>(url: string, data?: any) => apiRequest<T>('PUT', url, data),
  patch: <T = any>(url: string, data?: any) => apiRequest<T>('PATCH', url, data),
  delete: <T = any>(url: string) => apiRequest<T>('DELETE', url),
}

