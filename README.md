# Antichat — Premium Real-Time Messaging Application

Antichat is a high-performance, glassmorphic, real-time messaging application. Built using a modern JavaScript stack, it features seamless message exchange, instant status updates, rich file uploads, typing feedback, and browser-native push alerts.

> Status: 🟢 **Ongoing Development (Underway)**
> 
> The core communication infrastructure and visual systems are fully functional. Ongoing work focuses on refinement, verification, and visual polish.

---

## 🚀 Key Features

- **Real-Time Communication**: One-to-one direct messages and multi-user group chat channels powered by Socket.IO.
- **Presence Indicators**: Dynamic online/offline badges that sync instantly across all user directories.
- **Typing Indicators**: Real-time feedback alerts when another user in the room is typing.
- **Rich Media Sharing**: Static storage serving for attached images (inline thumbnails), video/audio players, PDFs, and generic files.
- **Web Alerts & Tone Synthesis**: Synthetic audio chime notifications generated dynamically via the browser Web Audio API, combined with system-level Desktop Notifications.
- **Glassmorphic Aesthetics**: Modern dark theme leveraging harmonic violet/teal glow backdrops, smooth keyframe animations, and custom scrollbars.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite-scaffolded Single Page Application)
- **Backend**: Node.js, Express
- **WebSocket Engine**: Socket.IO
- **File Handling**: Multer (configured for local uploads up to 10MB)
- **Database**: Custom local persistent JSON database manager (`server/db.js`)
- **Icons**: Lucide React

---

## 📁 Workspace Architecture

```text
Chat-app/
├── package.json         # Workspace scripts orchestrating client and server
├── README.md            # Project description and status (this file)
├── server/              # Node.js backend service
│   ├── index.js         # Express routes, file upload routes, Socket handlers
│   ├── db.js            # Custom JSON database persistence layer
│   ├── database.json    # Local JSON storage file (created on startup)
│   └── uploads/         # Attached files directory
└── client/              # React frontend application
    ├── index.html       # HTML entry point (SEO metadata included)
    ├── src/
    │   ├── main.jsx     # App bootstrap
    │   ├── App.jsx      # Socket connection, status sync, app router
    │   ├── index.css    # Colors, fonts, glassmorphism CSS systems
    │   └── components/
    │       ├── Login.jsx      # Login screen & interactive avatar select
    │       ├── Sidebar.jsx    # Chats, search, and group creation modals
    │       └── ChatWindow.jsx # Scrolled chat thread, emojis, & upload handlers
```

---

## 💻 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### 1. Installation
Run the root package installer to fetch dependencies for both the frontend client and the backend server:
```bash
npm run install:all
```

### 2. Run the Application
Start both the Socket.IO backend (port `5055`) and the Vite React frontend (port `5173`) concurrently:
```bash
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/) in your web browser to enter the application. To test real-time synchronization, open a second browser window or private tab.
