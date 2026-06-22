import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';

export default function App() {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState({}); // roomId -> array of messages
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({}); // roomId -> array of usernames
  
  const socketRef = useRef(null);

  // Request browser notification permissions on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Try loading persistent session from localStorage
    const savedUser = localStorage.getItem('chat_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
      } catch (err) {
        localStorage.removeItem('chat_user');
      }
    }
  }, []);

  // Sync state and connect socket when user logs in
  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Load initial directories
    fetchUsers();
    fetchRooms(user.username);

    // Initialize Socket connection
    const socket = io('http://localhost:5055');
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to backend Socket.IO server');
      socket.emit('user_join', user.username);
    });

    // Handle user status changes (online/offline)
    socket.on('user_status', ({ username, online, lastSeen }) => {
      setUsers(prev => prev.map(u => 
        u.username === username ? { ...u, online, lastSeen } : u
      ));
    });

    // Handle new rooms created globally
    socket.on('room_created', (room) => {
      if (room.members.includes(user.username)) {
        setRooms(prev => {
          // Avoid duplicate rooms
          if (prev.some(r => r.id === room.id)) return prev;
          return [...prev, room];
        });
        socket.emit('join_room', room.id);
      }
    });

    // Handle incoming messages
    socket.on('new_msg', (msg) => {
      setMessages(prev => {
        const roomMsgs = prev[msg.roomId] || [];
        return {
          ...prev,
          [msg.roomId]: [...roomMsgs, msg]
        };
      });

      // Play sound and trigger desktop notifications
      if (msg.sender !== user.username) {
        playSynthNotificationSound();
        triggerDesktopNotification(msg);
      }
    });

    // Handle typing status updates
    socket.on('typing_status', ({ roomId, username, isTyping }) => {
      setTypingUsers(prev => {
        const currentList = prev[roomId] || [];
        if (isTyping) {
          if (currentList.includes(username)) return prev;
          return { ...prev, [roomId]: [...currentList, username] };
        } else {
          return { ...prev, [roomId]: currentList.filter(u => u !== username) };
        }
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  // Load messages whenever active room changes
  useEffect(() => {
    if (!activeRoom) return;

    // Check if we already loaded messages for this room
    if (!messages[activeRoom.id]) {
      fetchMessages(activeRoom.id);
    }
  }, [activeRoom]);

  // --- HTTP API CALLS ---

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:5055/api/users');
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load user directory:', err);
    }
  };

  const fetchRooms = async (username) => {
    try {
      const res = await fetch(`http://localhost:5055/api/rooms?username=${username}`);
      const data = await res.json();
      setRooms(data);
    } catch (err) {
      console.error('Failed to load user chats:', err);
    }
  };

  const fetchMessages = async (roomId) => {
    try {
      const res = await fetch(`http://localhost:5055/api/rooms/${roomId}/messages`);
      const data = await res.json();
      setMessages(prev => ({
        ...prev,
        [roomId]: data
      }));
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  const handleCreateRoom = async (roomPayload) => {
    try {
      const res = await fetch('http://localhost:5055/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomPayload)
      });
      const room = await res.json();
      
      // Update room state locally if not already handled
      setRooms(prev => {
        if (prev.some(r => r.id === room.id)) return prev;
        return [...prev, room];
      });

      // Join socket room
      if (socketRef.current) {
        socketRef.current.emit('join_room', room.id);
      }

      setActiveRoom(room);
    } catch (err) {
      console.error('Failed to create room:', err);
    }
  };

  const handleSendMessage = (text, filePayload = null) => {
    if (!socketRef.current || !activeRoom) return;
    socketRef.current.emit('send_msg', {
      roomId: activeRoom.id,
      text,
      file: filePayload
    });
  };

  const handleTyping = (roomId, isTyping) => {
    if (!socketRef.current) return;
    socketRef.current.emit('typing', { roomId, isTyping });
  };

  // --- AUDIO SYNTH & PUSH NOTIFICATIONS ---

  const playSynthNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 Tone
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.08); // A5 Tone

      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.25);
    } catch (err) {
      console.error('Audio synthesis failed:', err);
    }
  };

  const triggerDesktopNotification = (msg) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const isFocused = document.hasFocus();
      const isSameRoom = activeRoom && activeRoom.id === msg.roomId;

      if (!isFocused || !isSameRoom) {
        let title = `New message from ${msg.sender}`;
        const currentRoom = rooms.find(r => r.id === msg.roomId);
        if (currentRoom && currentRoom.type === 'group') {
          title = `${msg.sender} in #${currentRoom.name}`;
        }

        new Notification(title, {
          body: msg.text || (msg.file ? `📁 Shared a file: ${msg.file.name}` : ''),
          silent: true // We play our custom Web Audio sound instead
        });
      }
    }
  };

  // --- USER SESSION CONTROLS ---

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem('chat_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveRoom(null);
    setRooms([]);
    setMessages({});
    localStorage.removeItem('chat_user');
  };

  return (
    <div style={{
      width: '95vw',
      height: '90vh',
      maxWidth: '1200px',
      maxHeight: '800px',
      display: 'flex',
      borderRadius: '24px',
      overflow: 'hidden',
      boxShadow: '0 30px 70px rgba(0, 0, 0, 0.6)',
      border: '1px solid var(--glass-border)',
      background: 'rgba(10, 14, 23, 0.25)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)'
    }}>
      {!user ? (
        <div style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <Login onLogin={handleLogin} />
        </div>
      ) : (
        <>
          <Sidebar
            currentUser={user}
            rooms={rooms}
            users={users}
            activeRoom={activeRoom}
            setActiveRoom={setActiveRoom}
            onCreateRoom={handleCreateRoom}
            onLogout={handleLogout}
          />
          <ChatWindow
            currentUser={user}
            activeRoom={activeRoom}
            messages={messages[activeRoom?.id] || []}
            users={users}
            typingUsers={typingUsers}
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
          />
        </>
      )}
    </div>
  );
}
