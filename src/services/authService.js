import api from './api'

export const authService = {
  /**
   * Send raw Telegram Mini App initData to the backend for signature verification
   * and customer creation/lookup.
   * @param {string} initData
   */
  async loginWithTelegram(initData) {
    const { data } = await api.post('/auth/telegram', { initData })
    return data
  },

  /**
   * Authenticate an admin/user with email and password against the backend database.
   * @param {string} email
   * @param {string} password
   */
  async loginWithEmail(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    return data
  },

  /**
   * Fetch the authenticated customer profile using the active JWT.
   */
  async getMe() {
    const { data } = await api.get('/auth/me')
    return data
  },
}

export default authService
