const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

// Initial schema
const defaultSchema = {
  users: {}, // username -> { username, avatar, online, lastSeen }
  rooms: {}, // roomId -> { id, name, type, members }
  messages: [] // Array of { id, roomId, sender, text, file: { url, name, type }, timestamp }
};

let db = { ...defaultSchema };

// Helper to load db
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const fileData = fs.readFileSync(DB_FILE, 'utf8');
      db = JSON.parse(fileData);
      // Ensure structural safety
      if (!db.users) db.users = {};
      if (!db.rooms) db.rooms = {};
      if (!db.messages) db.messages = [];
    } else {
      saveDB();
    }
  } catch (err) {
    console.error('Error loading database, resetting to default:', err);
    db = { ...defaultSchema };
    saveDB();
  }
}

// Helper to save db
function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

// Initialize on load
loadDB();

module.exports = {
  // --- USERS ---
  getUser: (username) => {
    return db.users[username] || null;
  },

  addUser: (username, avatar) => {
    if (!db.users[username]) {
      db.users[username] = {
        username,
        avatar: avatar || 'avatar1',
        online: false,
        lastSeen: new Date().toISOString()
      };
      saveDB();
    }
    return db.users[username];
  },

  updateUserStatus: (username, online) => {
    if (db.users[username]) {
      db.users[username].online = online;
      db.users[username].lastSeen = new Date().toISOString();
      saveDB();
      return db.users[username];
    }
    return null;
  },

  getAllUsers: () => {
    return Object.values(db.users);
  },

  // --- ROOMS ---
  getRoomsForUser: (username) => {
    return Object.values(db.rooms).filter(room => room.members.includes(username));
  },

  createRoom: (name, type, members) => {
    const id = type === 'direct' 
      ? ['direct', ...[...members].sort()].join('_')
      : 'group_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);

    // If direct room already exists, return it
    if (type === 'direct' && db.rooms[id]) {
      return db.rooms[id];
    }

    db.rooms[id] = {
      id,
      name: type === 'direct' ? '' : name,
      type,
      members: Array.from(new Set(members)) // unique members
    };
    saveDB();
    return db.rooms[id];
  },

  getOrCreateDirectRoom: (user1, user2) => {
    const id = ['direct', ...[user1, user2].sort()].join('_');
    if (db.rooms[id]) {
      return db.rooms[id];
    }
    db.rooms[id] = {
      id,
      name: '',
      type: 'direct',
      members: [user1, user2]
    };
    saveDB();
    return db.rooms[id];
  },

  getRoom: (roomId) => {
    return db.rooms[roomId] || null;
  },

  // --- MESSAGES ---
  addMessage: (roomId, sender, text, file = null) => {
    const message = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      roomId,
      sender,
      text: text || '',
      file, // { url, name, type }
      timestamp: new Date().toISOString()
    };
    db.messages.push(message);
    saveDB();
    return message;
  },

  getMessagesForRoom: (roomId) => {
    return db.messages.filter(msg => msg.roomId === roomId);
  }
};
