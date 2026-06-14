import endpoints from '../endpoints/endpoints.jsx'

const authKeys = ['user', 'token', 'authToken']

const clearStorageItem = (key) => {
  localStorage.removeItem(key)
  sessionStorage.removeItem(key)
}

export const clearAuthData = () => {
  authKeys.forEach(clearStorageItem)
}

export const getStoredUser = () => {
  const userData = localStorage.getItem('user') || sessionStorage.getItem('user')
  if (!userData) {
    return null
  }
  try {
    return JSON.parse(userData)
  } catch {
    return userData
  }
}

export const getAuthToken = () =>
  localStorage.getItem('token') ||
  sessionStorage.getItem('token') ||
  localStorage.getItem('authToken') ||
  sessionStorage.getItem('authToken') ||
  ''

const dispatchAuthChange = () => {
  window.dispatchEvent(new Event('auth-change'))
}

const request = async (url, fields) => {
  const body = new FormData()

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      body.append(key, value)
    }
  })

  const response = await fetch(url, {
    method: 'POST',
    body,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }

  if (data.error || data.success === false) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

export const createAccount = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw new Error('Name, email and password are required')
  }

  return await request(endpoints.acc_create, {
    name,
    email,
    password,
  })
}

export const loginUser = async ({ email, password, remember = false }) => {
  if (!email || !password) {
    throw new Error('Email and password are required')
  }

  const data = await request(endpoints.login, {
    email,
    password,
  })

  const token = data.token || data.authToken || data.accessToken
  if (!token) {
    throw new Error(data.message || 'Login failed: missing token')
  }

  const storage = remember ? localStorage : sessionStorage
  storage.setItem('token', token)
  storage.setItem('authToken', token)
  storage.setItem('user', JSON.stringify(data.user || { email }))

  dispatchAuthChange()
  return data
}

export const fetchOrderHistory = async () => {
  const token = getAuthToken()
  if (!token) {
    throw new Error('Missing auth token')
  }

  const data = await request(endpoints.orderHistory, {
    token,
  })

  if (Array.isArray(data.orders)) {
    return data.orders
  }

  if (Array.isArray(data.data)) {
    return data.data
  }

  if (Array.isArray(data)) {
    return data
  }

  return []
}

export const logoutUser = async () => {
  const token = getAuthToken()
  try {
    if (token) {
      await request(endpoints.logout, { token })
    }
  } finally {
    clearAuthData()
    dispatchAuthChange()
  }
}
