import { useState } from 'react'
import { createAccount } from '../src/api.js'
import endpoints from '../endpoints/endpoints.jsx'

const CreateAccount = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      await createAccount({ username, password })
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
    <section id="create-account-form">
      <h2>Create Account</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <button type="button" onClick={navigateToLogin}>
        Back to Login
      </button>
    </section>
  )
}

export default CreateAccount
