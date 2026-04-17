import { useState } from 'react'
import { auth, db } from '../firebase'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAuth = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isSignUp) {
        // Sign up
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        
        // Save user to Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          uid: userCredential.user.uid,
          email: email,
          displayName: displayName || email.split('@')[0],
          createdAt: serverTimestamp()
        })
      } else {
        // Sign in
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h1>⌛ Yappacino</h1>
        <p style={{ color: '#00ff41', textAlign: 'center', marginBottom: '20px', fontSize: '12px' }}>
          Terminal Chat • GCP Powered
        </p>

        {error && (
          <div style={{ color: '#ff4444', marginBottom: '15px', border: '1px solid #ff4444', padding: '8px' }}>
            ✗ {error}
          </div>
        )}

        <form onSubmit={handleAuth}>
          {isSignUp && (
            <div className="form-group">
              <label>Username:</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="your_username"
                required={isSignUp}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="button" style={{ width: '100%', marginBottom: '10px' }} disabled={loading}>
            {loading ? '⟳ Processing...' : isSignUp ? '$ signup' : '$ login'}
          </button>
        </form>

        <button
          type="button"
          className="button"
          style={{ width: '100%' }}
          onClick={() => {
            setIsSignUp(!isSignUp)
            setError('')
          }}
        >
          {isSignUp ? '← back to login' : 'create account →'}
        </button>
      </div>
    </div>
  )
}
