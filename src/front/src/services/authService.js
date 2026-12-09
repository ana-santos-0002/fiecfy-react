import { apiRequest } from './api'

export const authService = {
  async register(name, email, password, passwordConfirmation) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      }),
    })
  },
  async login(email, password) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  async me() {
    return apiRequest('/me')
  },
  async logout() {
    return apiRequest('/auth/logout', { method: 'POST' })
  },
}
