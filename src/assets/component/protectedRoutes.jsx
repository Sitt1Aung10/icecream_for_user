import { useEffect, useState } from 'react'
import Login from '../../../pages/login.jsx'
import CreateAccount from '../../../pages/acc_create.jsx'

const authKeys = ['user', 'token', 'authToken', 'accessToken']

const hasLoginSession = () =>
  authKeys.some(
    (key) => localStorage.getItem(key) || sessionStorage.getItem(key),
  )

const publicPaths = ['/login', '/acc_create']

const ProtectedRoutes = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(hasLoginSession)
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const syncLoginState = () => {
      setIsLoggedIn(hasLoginSession())
      setPath(window.location.pathname)
    }

    window.addEventListener('storage', syncLoginState)
    window.addEventListener('auth-change', syncLoginState)

    return () => {
      window.removeEventListener('storage', syncLoginState)
      window.removeEventListener('auth-change', syncLoginState)
    }
  }, [])

  useEffect(() => {
    const handleRouteChange = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handleRouteChange)

    return () => {
      window.removeEventListener('popstate', handleRouteChange)
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn && !publicPaths.includes(path)) {
      window.history.replaceState(null, '', '/login')
    }

    if (isLoggedIn && publicPaths.includes(path)) {
      window.history.replaceState(null, '', '/')
    }
  }, [isLoggedIn, path])

  if (!isLoggedIn) {
    return window.location.pathname === '/acc_create' ? <CreateAccount /> : <Login />
  }

  return children
}

export default ProtectedRoutes
