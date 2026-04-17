import { useState, useEffect } from 'react'
import { auth, db } from './firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import AuthPage from './pages/AuthPage'
import ChatPage from './pages/ChatPage'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Listen to authentication state changes
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Fetch user profile from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid))
          if (userDoc.exists()) {
            setUser({
              uid: currentUser.uid,
              email: currentUser.email,
              ...userDoc.data()
            })
          } else {
            // Fallback if profile not found
            setUser({
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.email.split('@')[0]
            })
          }
        } catch (err) {
          console.error('Error fetching user profile:', err)
          setUser(currentUser)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="auth-container">
        <div className="auth-form">
          <h1>Yappacino</h1>
          <p style={{ color: '#00ff41', textAlign: 'center' }}>Loading...</p>
        </div>
      </div>
    )
  }

  return user ? <ChatPage user={user} /> : <AuthPage />
}

export default App
