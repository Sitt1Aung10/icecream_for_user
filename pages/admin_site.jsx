import { useState } from 'react'
import { getAuthToken, getStoredUser } from '../src/api.js'
import './pt_charge.css'
import endpoints from '../endpoints/endpoints.js'

const pointPackages = [
  { title: '10 points', points: 10, price: '3500 MMK' },
  { title: '25 points', points: 25, price: '8750 MMK' },
  { title: '50 points', points: 50, price: '16000 MMK' },
  { title: '100 points', points: 100, price: '32000 MMK' },
]

const AdminSite = () => {
  const [userId, setUserId] = useState('')
  const [selectedPoints, setSelectedPoints] = useState(10)
  const [statusMessage, setStatusMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const storedUser = getStoredUser()
  const token = getAuthToken()

  const parseResponse = async (response) => {
    const text = await response.text()

    try {
      return JSON.parse(text)
    } catch {
      return { message: text }
    }
  }

  const postToEndpoint = async (url, fields = {}) => {
    const payload = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    )

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const data = await parseResponse(response)

    if (!response.ok) {
      const fallbackMessage = response.status === 404
        ? 'The backend endpoint is currently unavailable. Please confirm the server is running.'
        : data.message || `Request failed (${response.status})`
      throw new Error(fallbackMessage)
    }

    if (data.error || data.success === false) {
      throw new Error(data.message || 'Request failed')
    }

    return data
  }

  const buildIdentityFields = (targetUserId = '') => ({
    token,
    username: storedUser?.username || '',
    phonenumber: storedUser?.phonenumber || '',
    ID_number: targetUserId,
    user_id: targetUserId,
    id: targetUserId,
  })

  const handleSelectPackage = (points) => {
    setSelectedPoints(points)
    setStatusMessage('')
  }

  const handleCheckUserId = async (event) => {
    event.preventDefault()
    const trimmedId = userId.trim()

    if (!trimmedId) {
      setStatusMessage('Please enter a User ID to check.')
      return
    }

    if (!token) {
      setStatusMessage('Please log in before checking a user.')
      return
    }

    setIsLoading(true)
    setStatusMessage('')

    try {
      const data = await postToEndpoint(endpoints.adminSite, buildIdentityFields(trimmedId))
      const successMessage = data.message || 'User ID verified successfully.'
      setStatusMessage(successMessage)
    } catch (error) {
      setStatusMessage(error.message || 'Unable to verify user ID right now.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGrantPoints = async () => {
    const trimmedId = userId.trim()

    if (!trimmedId) {
      setStatusMessage('Enter a User ID before granting points.')
      return
    }

    if (!token) {
      setStatusMessage('Please log in before granting points.')
      return
    }

    setIsLoading(true)
    setStatusMessage('')

    try {
      const data = await postToEndpoint(endpoints.adminSite, {
        ...buildIdentityFields(trimmedId),
        points: selectedPoints,
      })

      setStatusMessage(data.message || `Successfully granted ${selectedPoints} points to User ID ${trimmedId}.`)
    } catch (error) {
      setStatusMessage(error.message || 'Unable to grant points right now.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section id="center">
      <div className="point-charge-card admin-charge-card">
        <div className="point-charge-header">
          <h2>Admin Point Charge Dashboard</h2>
          <p>
            Use the controls below to verify a User ID and select a points package to credit.
          </p>
        </div>

        <div className="point-charge-grid admin-point-grid">
          {pointPackages.map((pkg) => (
            <button
              key={pkg.points}
              type="button"
              className={`point-package ${selectedPoints === pkg.points ? 'active' : ''}`}
              onClick={() => handleSelectPackage(pkg.points)}
            >
              <h3>{pkg.title}</h3>
              <p>{pkg.points} points</p>
              <p>{pkg.price}</p>
            </button>
          ))}
        </div>

        <div className="admin-user-check">
          <form onSubmit={handleCheckUserId}>
            <div className="input-group admin-input-group">
              <label>Check User ID</label>
              <input
                type="text"
                placeholder="User ID, account number, or username"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>

            <div className="admin-actions-row">
              <button type="submit" className="admin-check-btn" disabled={isLoading}>
                {isLoading ? 'Processing...' : 'Check User ID'}
              </button>
              <button
                type="button"
                className="admin-grant-btn"
                onClick={handleGrantPoints}
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : 'Grant Points'}
              </button>
            </div>
          </form>

          {statusMessage && <div className="admin-status-message">{statusMessage}</div>}
        </div>
      </div>
    </section>
  )
}

export default AdminSite
