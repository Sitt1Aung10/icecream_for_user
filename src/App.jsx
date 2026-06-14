import { useEffect, useState } from 'react'
import ProtectedRoutes from './assets/component/protectedRoutes.jsx'
import { fetchOrderHistory, getStoredUser, logoutUser } from './api.js'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [logoutLoading, setLogoutLoading] = useState(false)

  useEffect(() => {
    setUser(getStoredUser())

    const loadHistory = async () => {
      try {
        const orderData = await fetchOrderHistory()
        setOrders(orderData)
      } catch (err) {
        setError(err.message || 'Unable to load order history')
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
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

  return (
    <ProtectedRoutes>
      <section id="center">
        <div className="header-row">
          <div>
            <h4>Points : {user?.points ?? 'N/A'}</h4>
            <h1>{user?.name || user?.username || user?.email || 'Username'}</h1>
          </div>
          <button onClick={handleLogout} disabled={logoutLoading}>
            {logoutLoading ? 'Logging out...' : 'Logout'}
          </button>
        </div>

        <button className="secondary">Point Charge</button>

        <div className="order-history">
          <h3>Order History</h3>
          {loading && <p>Loading order history...</p>}
          {error && <p className="error">{error}</p>}
          {!loading && orders.length === 0 && <p>No orders found.</p>}
          {orders.length > 0 && (
            <ul>
              {orders.map((order, index) => (
                <li key={order.id || index}>
                  <strong>Order #{order.id || index + 1}</strong>
                  <div>{order.item || order.description || 'No details available'}</div>
                  <div>{order.date || order.created_at || order.timestamp || ''}</div>
                  <div>{order.total ? `Total: ${order.total}` : ''}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </ProtectedRoutes>
  )
}

export default App
