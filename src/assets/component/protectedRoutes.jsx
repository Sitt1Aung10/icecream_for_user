import { useEffect, useState } from 'react'
import Login from '../../../pages/login.jsx'
import CreateAccount from '../../../pages/acc_create.jsx'

const authKeys = ['user', 'token', 'authToken']

const hasLoginSession = () =>
  authKeys.some(
    (key) => localStorage.getItem(key) || sessionStorage.getItem(key),
  )

const publicPaths = ['/login', '/acc_create']

const ProtectedRoutes = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(hasLoginSession)

  useEffect(() => {
    const syncLoginState = () => setIsLoggedIn(hasLoginSession())

    window.addEventListener('storage', syncLoginState)
    window.addEventListener('auth-change', syncLoginState)

    return () => {
      window.removeEventListener('storage', syncLoginState)
      window.removeEventListener('auth-change', syncLoginState)
    }
  }, [])

  useEffect(() => {
    const path = window.location.pathname

    if (!isLoggedIn && !publicPaths.includes(path)) {
      window.history.replaceState(null, '', '/login')
    }

    if (isLoggedIn && publicPaths.includes(path)) {
      window.history.replaceState(null, '', '/')
    }
  }, [isLoggedIn])

  if (!isLoggedIn) {
    return window.location.pathname === '/acc_create' ? <CreateAccount /> : <Login />
  }

  return children
}

export default ProtectedRoutes
