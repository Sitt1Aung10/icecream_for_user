import endpoints from '../endpoints/endpoints.js'

const authKeys = ['user', 'token', 'authToken', 'accessToken', 'tokenType']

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
  localStorage.getItem('accessToken') ||
  sessionStorage.getItem('accessToken') ||
  ''

const getAuthTokenType = () =>
  localStorage.getItem('tokenType') ||
  sessionStorage.getItem('tokenType') ||
  'Bearer'

const dispatchAuthChange = () => {
  window.dispatchEvent(new Event('auth-change'))
}

const normalizeTokenType = (tokenType) => {
  const value = String(tokenType || 'Bearer').trim()
  if (!value) {
    return 'Bearer'
  }

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

const tokenSources = (data) =>
  [data, data?.data, data?.auth, data?.admin].filter(
    (source) => source && typeof source === 'object' && !Array.isArray(source),
  )

const extractToken = (data) => {
  for (const source of tokenSources(data)) {
    const token =
      source.token ||
      source.authToken ||
      source.accessToken ||
      source.access_token

    if (typeof token === 'string') {
      return token
    }

    if (token && typeof token === 'object') {
      return (
        token.value ||
        token.token ||
        token.authToken ||
        token.accessToken ||
        token.access_token ||
        ''
      )
    }
  }

  return ''
}

const extractTokenType = (data) => {
  for (const source of tokenSources(data)) {
    const tokenType =
      source.tokenType ||
      source.token_type ||
      source.type ||
      source.token?.type ||
      source.token?.tokenType ||
      source.token?.token_type

    if (tokenType) {
      return normalizeTokenType(tokenType)
    }
  }

  return 'Bearer'
}

const cleanUserFields = (fields) =>
  Object.fromEntries(
    Object.entries(fields).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )

const extractUser = (data, fallbackUser) => {
  for (const source of tokenSources(data)) {
    const user = source.user || source.account || source.customer || source.admin
    if (user && typeof user === 'object' && !Array.isArray(user)) {
      return {
        ...fallbackUser,
        ...user,
        admin: user?.admin ?? source.admin ?? fallbackUser?.admin,
        isAdmin:
          user?.isAdmin ?? user?.is_admin ?? source.isAdmin ?? source.is_admin ?? fallbackUser?.isAdmin,
        role:
          user?.role ?? source.role ?? source.type ?? fallbackUser?.role,
      }
    }

    const userFields = cleanUserFields({
      id: source.id,
      name: source.name,
      username: source.username,
      phonenumber: source.phonenumber || source.phoneNumber || source.phone,
      ID_number: source.ID_number || source.id_number,
      points: source.points,
      admin: source.admin,
      isAdmin: source.isAdmin ?? source.is_admin,
      role: source.role ?? source.type,
    })

    if (Object.keys(userFields).length > 0) {
      return {
        ...fallbackUser,
        ...userFields,
      }
    }
  }

  return fallbackUser
}

const parseResponse = (text) => {
  if (!text) {
    return {}
  }

  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

const request = async (url, fields = {}, options = {}) => {
  const body = new FormData()

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      body.append(key, value)
    }
  })

  const headers = {}
  if (options.token) {
    headers.Authorization = `${normalizeTokenType(options.tokenType)} ${options.token}`
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body,
  })

  const data = parseResponse(await response.text())

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }

  if (data.error || data.success === false) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

const generateFourDigitCode = () => {
  const min = 1000
  const range = 9000

  if (globalThis.crypto?.getRandomValues) {
    const values = new Uint32Array(1)
    globalThis.crypto.getRandomValues(values)
    return String(min + (values[0] % range))
  }

  return String(Math.floor(min + Math.random() * range))
}

export const createAccount = async ({ username , password , phonenumber, ID_number = generateFourDigitCode() }, url = endpoints.acc_create) => {
  if (!username || !password) {
    throw new Error('Name, and password are required')
  }

  return await request(url, {
    username,
    password,
    phonenumber,
    ID_number,
  })
}

export const loginUser = async ({ username , password, remember = false }, url = endpoints.login) => {
  if (!username || !password) {
    throw new Error('username and password are required')
  }

  const data = await request(url, {
    username,
    password,
  })

  const token = extractToken(data)
  if (!token) {
    throw new Error(data.message || 'Login failed: missing token')
  }
  const tokenType = extractTokenType(data)

  const storage = remember ? localStorage : sessionStorage
  storage.setItem('token', token)
  storage.setItem('authToken', token)
  storage.setItem('accessToken', token)
  storage.setItem('tokenType', tokenType)
  storage.setItem('user', JSON.stringify(extractUser(data, { username })))

  dispatchAuthChange()
  return data
}

const getUserStorage = () => {
  if (
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('user')
  ) {
    return localStorage
  }

  return sessionStorage
}

export const fetchUserProfile = async () => {
  const token = getAuthToken()
  if (!token) {
    throw new Error('Missing auth token')
  }

  const storedUser = getStoredUser()
  const fields = {
    token,
    ...(storedUser?.username ? { username: storedUser.username } : {}),
    ...(storedUser?.phonenumber ? { phonenumber: storedUser.phonenumber } : {}),
    ...(storedUser?.ID_number ? { ID_number: storedUser.ID_number } : {}),
    ...(storedUser?.id_number ? { ID_number: storedUser.id_number } : {}),
  }

  const data = await request(endpoints.users, fields, {
    token,
    tokenType: getAuthTokenType(),
  })

  const profile = extractUser(data, storedUser || {})
  if (Object.keys(profile).length > 0) {
    getUserStorage().setItem('user', JSON.stringify(profile))
  }

  return profile
}

export const fetchOrderHistory = async () => {
  const token = getAuthToken()
  if (!token) {
    throw new Error('Missing auth token')
  }

  const user = getStoredUser()
  const fields = {
    token,
    ...(user?.username ? { username: user.username } : {}),
  }

  const data = await request(endpoints.orderHistory, fields, {
    token,
    tokenType: getAuthTokenType(),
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
      await request(endpoints.logout, { token }, {
        token,
        tokenType: getAuthTokenType(),
      })
    }
  } finally {
    clearAuthData()
    dispatchAuthChange()
  }
}
