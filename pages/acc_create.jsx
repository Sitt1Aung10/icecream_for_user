import { useState } from 'react'
import { createAccount } from '../src/api.js'
import endpoints from '../endpoints/endpoints.jsx'
import './acc_create.css'

const CreateAccount = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [phonenumber, setPhonenumber] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      await createAccount(
        {
          username,
          password,
          phonenumber
        },
        endpoints.acc_create
      )

      setSuccess('Account created successfully. Please login.')
      window.history.replaceState(null, '', '/login')
      window.dispatchEvent(new Event('auth-change'))
    } catch (err) {
      setError(err.message || 'Unable to create account')
    } finally {
      setIsLoading(false)
    }
  }

  const navigateToLogin = () => {
    window.history.replaceState(null, '', '/login')
    window.dispatchEvent(new Event('auth-change'))
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <h2>Create Account</h2>
        <p className="subtitle">
          Create your account and start your journey
        </p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>

          <div className="input-group">
            <label>Phone Number</label>
            <input
              type="text"
              value={phonenumber}
              onChange={(e) => setPhonenumber(e.target.value)}
              placeholder="+95 ..."
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="message error">{error}</p>}
          {success && <p className="message success">{success}</p>}

          <button
            className="create-btn"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <p className="login-text">
          Already have an account?
          <span onClick={navigateToLogin}> Log In</span>
        </p>
      </div>
    </div>
  )
}

export default CreateAccount