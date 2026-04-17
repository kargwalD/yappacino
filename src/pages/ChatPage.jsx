import { useState, useEffect, useRef } from 'react'
import { auth, db } from '../firebase'
import { signOut } from 'firebase/auth'
import { collection, query, where, getDocs, doc, setDoc, deleteDoc, getDoc, updateDoc } from 'firebase/firestore'
import UserList from '../components/UserList'
import ChatWindow from '../components/ChatWindow'

export default function ChatPage({ user }) {
  const [selectedUser, setSelectedUser] = useState(null)
  const [allUsers, setAllUsers] = useState([])
  const [friends, setFriends] = useState([])
  const [showMenu, setShowMenu] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showFriendsOnly, setShowFriendsOnly] = useState(true)
  const [showBioModal, setShowBioModal] = useState(false)
  const [bioText, setBioText] = useState(user.bio || '')

  // Load all users and friends
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load all users
        const usersCollection = collection(db, 'users')
        const q = query(usersCollection, where('uid', '!=', user.uid))
        const querySnapshot = await getDocs(q)
        
        const usersList = []
        querySnapshot.forEach((doc) => {
          usersList.push({
            id: doc.id,
            ...doc.data()
          })
        })
        
        setAllUsers(usersList)

        // Load current user's friends
        const friendsDocRef = doc(db, 'users', user.uid, 'friends_list', 'friends')
        const friendsDoc = await getDoc(friendsDocRef)
        
        if (friendsDoc.exists()) {
          const friendIds = friendsDoc.data().friendIds || []
          const friendsList = usersList.filter(u => friendIds.includes(u.id))
          setFriends(friendsList)
        }
      } catch (err) {
        console.error('Error loading data:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user.uid])

  const handleAddFriend = async (friendId, friendData) => {
    try {
      const friendsDocRef = doc(db, 'users', user.uid, 'friends_list', 'friends')
      const friendsDoc = await getDoc(friendsDocRef)
      
      let friendIds = friendsDoc.exists() ? friendsDoc.data().friendIds || [] : []
      
      if (!friendIds.includes(friendId)) {
        friendIds.push(friendId)
        await setDoc(friendsDocRef, { friendIds })
        
        // Add to local friends list
        setFriends([...friends, friendData])
      }
    } catch (err) {
      console.error('Error adding friend:', err)
    }
  }

  const handleRemoveFriend = async (friendId) => {
    try {
      const friendsDocRef = doc(db, 'users', user.uid, 'friends_list', 'friends')
      const friendsDoc = await getDoc(friendsDocRef)
      
      if (friendsDoc.exists()) {
        let friendIds = friendsDoc.data().friendIds || []
        friendIds = friendIds.filter(id => id !== friendId)
        await setDoc(friendsDocRef, { friendIds })
        
        // Remove from local friends list
        setFriends(friends.filter(f => f.id !== friendId))
        
        // Deselect if this friend was selected
        if (selectedUser?.id === friendId) {
          setSelectedUser(null)
        }
      }
    } catch (err) {
      console.error('Error removing friend:', err)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  const handleSaveBio = async () => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        bio: bioText.substring(0, 255)
      })
      setShowBioModal(false)
    } catch (err) {
      console.error('Error saving bio:', err)
    }
  }

  // Filter displayed users based on search and view mode
  const getDisplayedUsers = () => {
    let displayUsers = showFriendsOnly ? friends : allUsers
    
    if (searchQuery.trim()) {
      displayUsers = displayUsers.filter(u => 
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    return displayUsers
  }

  const displayedUsers = getDisplayedUsers()

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <span>Yappacino v1.0 | {user?.email}</span>
        <div style={{ position: 'relative' }}>
          <button 
            className="button" 
            style={{ padding: '4px 8px', fontSize: '12px' }} 
            onClick={() => setShowMenu(!showMenu)}
          >
            ⚙️ settings
          </button>
          {showMenu && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              background: '#0d0221',
              border: '1px solid #00ff41',
              marginTop: '4px',
              zIndex: 100,
              minWidth: '150px'
            }}>
              <button 
                className="button"
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '1px solid #00ff41',
                  textAlign: 'left',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  background: 'transparent'
                }}
                onClick={() => {
                  setShowBioModal(true)
                  setShowMenu(false)
                }}
              >
                $ about me
              </button>
              <button 
                className="button"
                style={{
                  width: '100%',
                  border: 'none',
                  textAlign: 'left',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  background: 'transparent'
                }}
                onClick={handleLogout}
              >
                $ logout
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="terminal-content">
        <div className="terminal-sidebar">
          <div style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #00ff41' }}>
            <div style={{ display: 'flex', gap: '5px', marginBottom: '10px' }}>
              <button
                className="button"
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  fontSize: '11px',
                  background: showFriendsOnly ? '#00ff41' : 'transparent',
                  color: showFriendsOnly ? '#0d0221' : '#00ff41'
                }}
                onClick={() => setShowFriendsOnly(true)}
              >
                friends
              </button>
              <button
                className="button"
                style={{
                  flex: 1,
                  padding: '4px 8px',
                  fontSize: '11px',
                  background: !showFriendsOnly ? '#00ff41' : 'transparent',
                  color: !showFriendsOnly ? '#0d0221' : '#00ff41'
                }}
                onClick={() => setShowFriendsOnly(false)}
              >
                search
              </button>
            </div>
            <input
              type="text"
              placeholder="search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'transparent',
                border: '1px solid #00ff41',
                color: '#00ff41',
                padding: '6px',
                fontFamily: 'Monaco, Courier New, monospace',
                fontSize: '11px',
                marginBottom: '10px'
              }}
            />
            <p style={{ fontSize: '11px', color: '#ffb700', marginBottom: '8px' }}>
              {showFriendsOnly ? 'FRIENDS' : 'RESULTS'}:
            </p>
          </div>
          {loading ? (
            <p style={{ fontSize: '11px', color: '#00ff41' }}>loading...</p>
          ) : displayedUsers.length === 0 ? (
            <p style={{ fontSize: '11px', color: '#00ff41' }}>no users found ›</p>
          ) : (
            <UserList 
              users={displayedUsers} 
              selectedUser={selectedUser} 
              onSelectUser={setSelectedUser}
              friends={friends}
              onAddFriend={handleAddFriend}
              onRemoveFriend={handleRemoveFriend}
              showFriendsOnly={showFriendsOnly}
            />
          )}
        </div>

        <div className="terminal-main">
          {selectedUser ? (
            <ChatWindow user={user} selectedUser={selectedUser} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <p style={{ color: '#00ff41', fontSize: '14px' }}>select a contact to start chatting ›</p>
            </div>
          )}
        </div>
      </div>

      {showBioModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#0d0221',
            border: '2px solid #00ff41',
            padding: '20px',
            minWidth: '400px',
            boxShadow: '0 0 20px rgba(0, 255, 65, 0.3)'
          }}>
            <h2 style={{ color: '#00ff41', marginBottom: '15px', fontSize: '16px' }}>$ about me</h2>
            
            <textarea
              value={bioText}
              onChange={(e) => setBioText(e.target.value.substring(0, 255))}
              placeholder="write a brief bio (0-255 characters)..."
              maxLength="255"
              style={{
                width: '100%',
                height: '100px',
                background: 'transparent',
                border: '1px solid #00ff41',
                color: '#00ff41',
                padding: '10px',
                fontFamily: 'Monaco, Courier New, monospace',
                fontSize: '12px',
                marginBottom: '10px',
                boxSizing: 'border-box',
                resize: 'none'
              }}
            />
            
            <div style={{ fontSize: '11px', color: '#ffb700', marginBottom: '15px' }}>
              {bioText.length}/255
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="button"
                style={{ flex: 1 }}
                onClick={handleSaveBio}
              >
                $ save
              </button>
              <button
                className="button"
                style={{ flex: 1 }}
                onClick={() => {
                  setBioText(user.bio || '')
                  setShowBioModal(false)
                }}
              >
                $ cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
