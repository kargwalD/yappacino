import { useState, useEffect, useRef } from 'react'
import { db } from '../firebase'
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, setDoc, deleteDoc } from 'firebase/firestore'
// Format timestamp to DD/MM/YY HH:MM:SS format (24-hour)
const formatTimestamp = (timestamp) => {
  if (!timestamp) return ''
  
  let date
  if (timestamp.toDate) {
    // Firestore Timestamp
    date = timestamp.toDate()
  } else if (timestamp instanceof Date) {
    date = timestamp
  } else {
    return ''
  }

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = String(date.getFullYear()).slice(-2)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`
}
export default function ChatWindow({ user, selectedUser }) {
  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [otherUserTyping, setOtherUserTyping] = useState(false)
  const [showUserBio, setShowUserBio] = useState(false)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const typingDocRef = useRef(null)

  // Generate consistent conversation ID
  const getConversationId = () => {
    const ids = [user.uid, selectedUser.id].sort()
    return ids.join('_')
  }

  const conversationId = getConversationId()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Listen to messages for this conversation in real-time
    console.log('Loading messages for conversation:', conversationId)
    console.log('User UID:', user.uid, 'Selected User ID:', selectedUser.id)
    
    const q = query(
      collection(db, 'messages'),
      where('conversationId', '==', conversationId)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log('Snapshot received, docs count:', snapshot.docs.length)
      const messagesList = []
      snapshot.forEach((doc) => {
        console.log('Message doc:', doc.data())
        messagesList.push({
          id: doc.id,
          ...doc.data()
        })
      })
      messagesList.sort((a, b) => {
        // Sort by timestamp manually since orderBy might have issues
        const aTime = a.timestamp?.toMillis?.() || a.timestamp || 0
        const bTime = b.timestamp?.toMillis?.() || b.timestamp || 0
        return aTime - bTime
      })
      console.log('Final messages:', messagesList)
      setMessages(messagesList)
      setLoading(false)
    }, (err) => {
      console.error('Error loading messages:', err)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [conversationId])

  // Listen to typing status
  useEffect(() => {
    const typingQuery = query(
      collection(db, 'typing_status'),
      where('conversationId', '==', conversationId),
      where('userId', '==', selectedUser.id)
    )

    const unsubscribe = onSnapshot(typingQuery, (snapshot) => {
      setOtherUserTyping(!snapshot.empty)
    })

    return () => unsubscribe()
  }, [conversationId, selectedUser.id])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim()) return

    try {
      await addDoc(collection(db, 'messages'), {
        conversationId: conversationId,
        senderId: user.uid,
        senderEmail: user.email,
        senderDisplayName: user.displayName || user.email.split('@')[0],
        text: messageInput,
        timestamp: serverTimestamp()
      })
      
      // Clear typing status
      if (typingDocRef.current) {
        await deleteDoc(typingDocRef.current)
        typingDocRef.current = null
      }
      
      setMessageInput('')
    } catch (err) {
      console.error('Error sending message:', err)
    }
  }

  const handleTyping = async (e) => {
    setMessageInput(e.target.value)

    try {
      // Create or update typing indicator
      if (!typingDocRef.current) {
        const typingDocId = `${conversationId}_${user.uid}`
        typingDocRef.current = doc(db, 'typing_status', typingDocId)
      }

      await setDoc(typingDocRef.current, {
        conversationId: conversationId,
        userId: user.uid,
        userName: user.displayName || user.email.split('@')[0],
        timestamp: serverTimestamp()
      })

      // Clear previous timeout
      clearTimeout(typingTimeoutRef.current)

      // Set new timeout to clear typing status after 1 second of inactivity
      typingTimeoutRef.current = setTimeout(async () => {
        if (typingDocRef.current) {
          try {
            await deleteDoc(typingDocRef.current)
            typingDocRef.current = null
          } catch (err) {
            console.error('Error clearing typing status:', err)
          }
        }
      }, 1000)
    } catch (err) {
      console.error('Error updating typing status:', err)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #00ff41' }}>
          <p style={{ fontSize: '11px', color: '#ffb700' }}>chatting with: {selectedUser.displayName || selectedUser.email}</p>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: '#00ff41', fontSize: '12px' }}>loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #00ff41', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => setShowUserBio(true)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ffb700',
            cursor: 'pointer',
            fontSize: '12px',
            fontFamily: 'Monaco, Courier New, monospace',
            fontWeight: 'bold',
            textDecoration: 'underline'
          }}
        >
          $ {selectedUser.displayName || selectedUser.email}
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="button" style={{ padding: '6px 12px', fontSize: '12px' }}>
            📞 call
          </button>
          <button className="button" style={{ padding: '6px 12px', fontSize: '12px' }}>
            📹 video
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 && (
          <p style={{ color: '#00ff41', fontSize: '12px', textAlign: 'left', marginTop: '20px' }}>no messages yet ›</p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.senderId === user.uid ? 'message-sent' : 'message-received'}`}>
            <span style={{ 
              color: msg.senderId === user.uid ? '#ffb700' : '#00ff41', 
              fontWeight: 'bold' 
            }}>
              {formatTimestamp(msg.timestamp)} {msg.senderDisplayName}{'>> '}
            </span>
            <span>{msg.text}</span>
          </div>
        ))}
        {otherUserTyping && (
          <div className="typing-indicator">
            <span style={{ color: '#ffb700', fontWeight: 'bold' }}>
              {selectedUser.displayName || selectedUser.email}
            </span>
            <span style={{ color: '#00ff41' }}> is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="input-container">
        <input
          type="text"
          className="input-field"
          placeholder={`${user.email.split('@')[0]}>> `}
          value={messageInput}
          onChange={handleTyping}
        />
        <button type="submit" className="button">
          send
        </button>
      </form>

      {showUserBio && (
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
            <h2 style={{ color: '#ffb700', marginBottom: '15px', fontSize: '16px' }}>
              $ {selectedUser.displayName || selectedUser.email}
            </h2>
            
            <div style={{
              background: 'transparent',
              border: '1px solid #00ff41',
              padding: '15px',
              marginBottom: '15px',
              minHeight: '80px',
              color: '#00ff41',
              fontSize: '12px',
              wordWrap: 'break-word',
              fontFamily: 'Monaco, Courier New, monospace'
            }}>
              {selectedUser.bio ? selectedUser.bio : '[ no bio yet ]'}
            </div>

            <button
              className="button"
              onClick={() => setShowUserBio(false)}
              style={{ width: '100%' }}
            >
              $ close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
