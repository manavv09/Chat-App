const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5055;

// Enable CORS
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

// Ensure uploads folder exists
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Configure multer for file sharing
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Create Server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// --- REST ROUTES ---

// Login/Register User
app.post('/api/login', (req, res) => {
  const { username, avatar } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }
  const cleanUsername = username.trim().toLowerCase();
  if (cleanUsername.length < 2) {
    return res.status(400).json({ error: 'Username must be at least 2 characters' });
  }

  const user = db.addUser(cleanUsername, avatar);
  res.json(user);
});

// Get all users
app.get('/api/users', (req, res) => {
  res.json(db.getAllUsers());
});

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Determine file type category
  let fileType = 'file';
  const mimetype = req.file.mimetype;
  if (mimetype.startsWith('image/')) {
    fileType = 'image';
  } else if (mimetype.startsWith('video/')) {
    fileType = 'video';
  } else if (mimetype.startsWith('audio/')) {
    fileType = 'audio';
  } else if (mimetype === 'application/pdf') {
    fileType = 'pdf';
  }

  const fileUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
  res.json({
    url: fileUrl,
    name: req.file.originalname,
    type: fileType
  });
});

// Get chats/rooms for a specific user
app.get('/api/rooms', (req, res) => {
  const { username } = req.query;
  if (!username) {
    return res.status(400).json({ error: 'Username query parameter is required' });
  }
  const cleanUsername = username.trim().toLowerCase();
  res.json(db.getRoomsForUser(cleanUsername));
});

// Get room messages
app.get('/api/rooms/:roomId/messages', (req, res) => {
  const { roomId } = req.params;
  const messages = db.getMessagesForRoom(roomId);
  res.json(messages);
});

// Create group or direct room
app.post('/api/rooms', (req, res) => {
  const { name, type, members } = req.body;
  if (!type || !members || !Array.isArray(members) || members.length === 0) {
    return res.status(400).json({ error: 'Invalid room arguments' });
  }

  const room = db.createRoom(name, type, members);
  
  // Notify connected sockets of the new room so they can join it
  io.emit('room_created', room);
  res.json(room);
});

// --- SOCKET.IO HANDLERS ---

// Map of username -> socketId
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // User registers their socket
  socket.on('user_join', (username) => {
    if (!username) return;
    const cleanUsername = username.toLowerCase();
    
    // Set user online
    db.updateUserStatus(cleanUsername, true);
    userSockets.set(cleanUsername, socket.id);
    socket.username = cleanUsername;

    console.log(`User registered: ${cleanUsername} (Socket: ${socket.id})`);

    // Let everyone know this user is online
    io.emit('user_status', { username: cleanUsername, online: true, lastSeen: new Date().toISOString() });

    // Join all rooms the user belongs to
    const rooms = db.getRoomsForUser(cleanUsername);
    rooms.forEach(room => {
      socket.join(room.id);
    });
  });

  // User joins a specific room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  // Handle messages
  socket.on('send_msg', ({ roomId, text, file }) => {
    if (!socket.username || !roomId) return;
    
    // Save to DB
    const message = db.addMessage(roomId, socket.username, text, file);

    // Emit message to everyone in the room (including sender)
    io.to(roomId).emit('new_msg', message);
  });

  // Typing indicator
  socket.on('typing', ({ roomId, isTyping }) => {
    if (!socket.username || !roomId) return;
    
    // Broadcast to others in the room
    socket.to(roomId).emit('typing_status', {
      roomId,
      username: socket.username,
      isTyping
    });
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (socket.username) {
      console.log(`User disconnected: ${socket.username}`);
      db.updateUserStatus(socket.username, false);
      userSockets.delete(socket.username);
      
      // Let everyone know this user is offline
      io.emit('user_status', { 
        username: socket.username, 
        online: false, 
        lastSeen: new Date().toISOString() 
      });
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
