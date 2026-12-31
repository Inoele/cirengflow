
const API_URL = 'https://cirengflow-production.up.railway.app/api/v1'
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('cirengflow_token')

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Terjadi kesalahan pada server.')
  }

  return result
}

export async function loginApi(identifier, password) {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  })

  localStorage.setItem('cirengflow_token', result.data.token)
  return result.data
}

export function logoutApi() {
  localStorage.removeItem('cirengflow_token')
}
