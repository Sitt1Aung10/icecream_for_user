import { useState } from 'react'
import { loginUser } from '../src/api.js'
import AccCreate from './acc_create.jsx'
import endpoints from '../endpoints/endpoints.jsx'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCreateAccount, setShowCreateAccount] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await loginUser({ username, password, remember })
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  if (showCreateAccount) {
    return (
      <AccCreate
        onBack={() => setShowCreateAccount(false)}
        onSuccess={() => setShowCreateAccount(false)}
      />
    )
  }

  return (
    <section id="auth-card">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            required
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Remember me
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <button type="button" onClick={() => setShowCreateAccount(true)}>
        Create Account
      </button>
    </section>
  )
}

export default Login
