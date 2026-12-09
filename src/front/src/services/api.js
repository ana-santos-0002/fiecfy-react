const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export function getToken() {
  return localStorage.getItem('fiecfy_token')
}

export function saveSession(token, user) {
  localStorage.setItem('fiecfy_token', token)
  localStorage.setItem('fiecfy_user', JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem('fiecfy_token')
  localStorage.removeItem('fiecfy_user')
}

export async function apiRequest(path, options = {}) {
  const { headers = {}, ...config } = options
  const token = getToken()
  const response = await fetch(/^https?:\/\//i.test(path) ? path : `${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...config,
    headers: {
      Accept: 'application/json',
      ...(config.body && !(config.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok) {
    const validationMessage = payload?.errors
      ? Object.values(payload.errors).flat().join(' ')
      : null
    throw new Error(validationMessage || payload?.message || `Erro HTTP ${response.status}`)
  }

  return payload
}

export async function fetchAllPages(endpoint) {
  const items = []
  let next = endpoint
  let pageCount = 0

  while (next && pageCount < 100) {
    const result = await apiRequest(next)
    const pageItems = Array.isArray(result) ? result : (result?.data || [])
    items.push(...pageItems)
    next = result?.links?.next || null
    pageCount += 1
  }

  return items
}
