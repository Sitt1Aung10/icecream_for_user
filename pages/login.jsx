import { useState } from 'react'
import { loginUser } from '../src/api.js'
import endpoints from '../endpoints/endpoints.jsx'
import './login.css'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await loginUser(
        {
          username,
          password,
          remember
        },
        endpoints.login
      )
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAccount = () => {
    window.history.pushState(null, '', '/acc_create')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome Back</h1>

        <p className="login-subtitle">
          Log in to manage your automated treats
        </p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="password-header">
            <label>Password</label>
            <button
              type="button"
              className="forgot-link"
            >
              Forgot Password?
            </button>
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <label className="remember-row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember me
          </label>

          <button
            className="login-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Login to Dashboard'}
          </button>
        </form>

        <div className="divider">
          <span>OR</span>
        </div>

        <button type="button" className="google-btn">
          Continue with Google
        </button>

        <p className="signup-text">
          New here?
          <span onClick={handleCreateAccount}>
            {' '}
            Create Account
          </span>
        </p>
      </div>

      <footer className="login-footer">
        <p>
          Privacy Policy &nbsp;&nbsp; Terms of Service
          &nbsp;&nbsp; Contact Support
        </p>
        <p>© 2024 NovaBot Systems. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Login