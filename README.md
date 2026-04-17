# Yappacino - Terminal Chat App 🖥️

A minimalist, terminal-styled chat application with real-time messaging, built with React, Vite, and Firebase/GCP.

## Features

- ✨ Terminal UI with monospace fonts (Monaco/Courier)
- 🔐 User authentication with Firebase
- 💬 Real-time messaging between two users
- ⌨️ Live typing indicators
- 🖇️ Contact management
- 📱 Responsive design
- 🎨 Green-on-black retro terminal theme

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Firebase (Authentication, Firestore, Realtime Database)
- **Infrastructure**: Google Cloud Platform (GCP)
- **Styling**: Terminal-themed CSS

## Project Structure

```
yappacino/
├── src/
│   ├── components/
│   │   ├── UserList.jsx       # Display list of users/contacts
│   │   └── ChatWindow.jsx     # Main chat interface
│   ├── pages/
│   │   ├── AuthPage.jsx       # Login/Signup page
│   │   └── ChatPage.jsx       # Main chat application
│   ├── App.jsx                # Main app component
│   ├── firebase.js            # Firebase configuration
│   ├── main.jsx               # React entry point
│   └── index.css              # Terminal-themed styles
├── index.html
├── vite.config.js
├── package.json
├── .env.example               # Environment variables template
└── README.md
```

## Setup Instructions

### 1. Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- GCP/Firebase account (free tier available)

### 2. Clone or Navigate to Project

```bash
cd /Users/dhruv/Desktop/Projects/yappacino
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable Authentication (Email/Password)
4. Create a Firestore Database (start in test mode for development)
5. Enable Realtime Database
6. Go to Project Settings and copy your Web App config
7. Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

8. Fill in your Firebase credentials in `.env.local`:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_DATABASE_URL=your_database_url
```

### 5. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 6. Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## Current Features (Phase 1)

- ✅ Terminal-styled UI
- ✅ User authentication
- ✅ Basic chat interface
- ✅ Message display with username prefix
- ✅ User contact list

## TODO / Next Phase

- 🔄 Real-time message sync with Firebase
- 🔄 Live typing indicators
- 🔄 User online/offline status
- 🔄 Message persistence in Firestore
- 🔄 Add/remove contacts feature
- 🔄 User profile management
- 🔄 Video call functionality (Phase 2)
- 🔄 Group chats (Phase 3)

## Development Notes

- Mock data is used for messages currently
- Firebase integration points are marked with `// TODO`
- Terminal styling uses #00ff41 (bright green) on #0d0221 (dark background)
- Font: Monaco (fallback: Courier New)

## Firebase Structure (To be implemented)

```
/users/{userId}
  - email
  - displayName
  - createdAt
  - lastSeen

/conversations/{conversationId}
  - participants: [userId1, userId2]
  - createdAt
  - lastMessage

/messages/{messageId}
  - conversationId
  - senderId
  - text
  - timestamp
  - isRead
```

## Troubleshooting

### Environment Variables Not Loading
- Make sure you've created `.env.local` (not `.env`)
- Vite requires `VITE_` prefix for frontend variables
- Restart dev server after adding env vars

### Firebase Authentication Issues
- Check Firebase project has Email/Password auth enabled
- Verify credentials in `.env.local` are correct
- Check browser console for detailed error messages

### Styling Issues
- Clear browser cache (Cmd+Shift+R on Mac)
- Restart dev server if CSS doesn't update

## License

MIT

## Support

For questions or issues, please check the TODO comments in source files for implementation points.
