import { useEffect, useState } from 'react'
import PtCharge from '../pages/pt_charge.jsx'
import AdminSite from '../pages/admin_site.jsx'
import ProtectedRoutes from './assets/component/protectedRoutes.jsx'
import { fetchOrderHistory, fetchUserProfile, getAuthToken, getStoredUser, logoutUser } from './api.js'
import './App.css'

function App() {
  const [user, setUser] = useState(() => getStoredUser())
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()))
  const [error, setError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const syncUser = () => {
      const storedUser = getStoredUser()
      setUser(storedUser)
      setPath(window.location.pathname)

      if (!storedUser) {
        setOrders([])
        setLoading(false)
        setError('')
        return
      }

      setLoading(true)
    }

    window.addEventListener('storage', syncUser)
    window.addEventListener('auth-change', syncUser)

    return () => {
      window.removeEventListener('storage', syncUser)
      window.removeEventListener('auth-change', syncUser)
    }
  }, [])

  useEffect(() => {
    if (!user) {
      return undefined
    }

    let isCancelled = false
    const loadHistory = async () => {
      try {
        const orderData = await fetchOrderHistory()
        if (!isCancelled) {
          setOrders(orderData)
          setError('')
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Unable to load order history')
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadHistory()

    return () => {
      isCancelled = true
    }
  }, [user])

  useEffect(() => {
    const handleRouteChange = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handleRouteChange)

    return () => {
      window.removeEventListener('popstate', handleRouteChange)
    }
  }, [])

  const handleLogout = async () => {
    setLogoutLoading(true)
    setError('')
    try {
      await logoutUser()
    } catch (err) {
      setError(err.message || 'Logout failed')
    } finally {
      setLogoutLoading(false)
    }
  }

  const handlePointCharge = () => {
    window.history.pushState(null, '', '/pt_charge')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleAdminNavigation = () => {
    window.history.pushState(null, '', '/admin_site')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const profileRefreshKey =
    user?.id ??
    user?.username ??
    user?.phonenumber ??
    user?.ID_number ??
    user?.id_number

  useEffect(() => {
    if (!user) {
      return undefined
    }

    let isCancelled = false

    const refreshProfile = async () => {
      try {
        const profile = await fetchUserProfile()
        if (!isCancelled && profile) {
          setUser(profile)
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Unable to refresh user profile')
        }
      }
    }

    refreshProfile()

    return () => {
      isCancelled = true
    }
  }, [profileRefreshKey])

  const displayPoints =
    user?.points ??
    user?.point ??
    user?.points_balance ??
    user?.points_total ??
    user?.user_points ??
    user?.point_balance ??
    'N/A'

  const isAdmin = Boolean(
    user?.admin ||
    user?.isAdmin ||
    user?.is_admin ||
    user?.role?.toString().toLowerCase() === 'admin' ||
    user?.userType?.toString().toLowerCase() === 'admin' ||
    user?.type?.toString().toLowerCase() === 'admin',
  )

  return (
    <ProtectedRoutes>
      {path === '/admin_site' ? (
        isAdmin ? (
          <AdminSite />
        ) : (
          <section className="dashboard">
            <div className="access-denied">
              <h2>Access denied</h2>
              <p>You do not have permission to view this page.</p>
            </div>
          </section>
        )
      ) : path === '/pt_charge' ? (
        <PtCharge />
      ) : (
        <section className="dashboard">
          <header className="dashboard-header">
            <div>
              <h1>Hello, {user?.username || 'User'}</h1>
              <p>Your personal scoop companion is ready.</p>
            </div>

            <button className="about-btn">About ScoopBot</button>

            <button
              className="logout-btn"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              {logoutLoading ? '...' : 'Logout'}
            </button>
          </header>

          <div className="membership-card">
            <span className="membership-label">
              VIP MEMBERSHIP
            </span>

            <div className="member-id">
              <p>Member ID</p>
              <h2>
                {user?.ID_number || user?.id_number || 'A1025'}
              </h2>

              {/* Small square below ID */}
              <div className="member-chip"></div>
            </div>

            <div className="premium-access">
              PREMIUM ACCESS
            </div>
          </div>

          <div className="balance-card">
            <div>
              <p>Available Balance</p>
              <h2>{displayPoints} Tokens</h2>
            </div>

            <button
              className="charge-btn"
              onClick={handlePointCharge}
            >
              +
            </button>
          </div>

          <div className="section-title">
            <h4>QUICK ACTIONS</h4>
          </div>

          <div className="actions-grid">
            <button
              className="action-card active"
              onClick={handlePointCharge}
            >
              Buy Tokens
            </button>

            <button className="action-card">
              History
            </button>

            {isAdmin && (
              <button
                className="action-card admin-card"
                onClick={handleAdminNavigation}
              >
                Admin Portal
              </button>
            )}
          </div>

          <div className="history-header">
            <h4>RECENT TRANSACTIONS</h4>
          </div>

          <div className="transaction-list">
            {orders.map((order, index) => (
              <div
                className="transaction-item"
                key={order.id || index}
              >
                <div>
                  <strong>
                    {order.icecreamname || 'Ice Cream'}
                  </strong>

                  <p>
                    {order.created_at ||
                      order.date ||
                      'Recent order'}
                  </p>
                </div>

                <div className="transaction-points">
                  -{order.icecream_amount || 1} Token
                </div>
              </div>
            ))}

            {!loading && orders.length === 0 && (
              <div className="empty-history">
                No transactions yet
              </div>
            )}
          </div>
        </section>
      )}
    </ProtectedRoutes>
  )
}

export default App
