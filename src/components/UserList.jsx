export default function UserList({ users, selectedUser, onSelectUser, friends, onAddFriend, onRemoveFriend, showFriendsOnly }) {
  const isFriend = (userId) => friends.some(f => f.id === userId)

  return (
    <div>
      {users.map((user) => {
        const friendStatus = isFriend(user.id)
        return (
          <div
            key={user.id}
            style={{
              padding: '8px',
              marginBottom: '5px',
              border: '1px solid #00ff41',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: selectedUser?.id === user.id ? '#00ff41' : 'transparent',
              color: selectedUser?.id === user.id ? '#0d0221' : '#00ff41',
              transition: 'all 0.3s ease'
            }}
          >
            <div 
              style={{ flex: 1 }}
              onClick={() => onSelectUser(user)}
            >
              <span>$ {user.displayName || user.email.split('@')[0]}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (friendStatus) {
                  onRemoveFriend(user.id)
                } else {
                  onAddFriend(user.id, user)
                }
              }}
              style={{
                background: friendStatus ? '#ff6b6b' : '#00ff41',
                border: 'none',
                color: friendStatus ? '#ffffff' : '#0d0221',
                padding: '4px 8px',
                fontSize: '10px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontFamily: 'Monaco, Courier New, monospace'
              }}
            >
              {friendStatus ? '✕' : '+'}
            </button>
          </div>
        )
      })}
    </div>
  )
}
