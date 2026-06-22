import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Users, FileText, Download, X, Eye } from 'lucide-react';
import { getAvatarStyle } from './Sidebar';

const QUICK_EMOJIS = ['😀', '😂', '🔥', '👍', '❤️', '🎉', '💡', '🚀', '👀'];

export default function ChatWindow({
  currentUser,
  activeRoom,
  messages,
  users,
  typingUsers,
  onSendMessage,
  onTyping
}) {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  // Scroll to bottom on new messages or room change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeRoom]);

  // Handle typing state
  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      onTyping(activeRoom.id, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      onTyping(activeRoom.id, false);
    }, 1500);
  };

  // Quick emoji insertion
  const handleAddEmoji = (emoji) => {
    setInputText(prev => prev + emoji);
  };

  // Handle file select
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds the 10MB limit.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit message
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    let fileData = null;

    if (selectedFile) {
      setUploading(true);
      setUploadProgress('Uploading file...');
      const formData = new FormData();
      formData.append('file', selectedFile);

      try {
        const res = await fetch('http://localhost:5055/api/upload', {
          method: 'POST',
          body: formData
        });
        if (!res.ok) {
          throw new Error('File upload failed');
        }
        fileData = await res.json();
      } catch (err) {
        console.error(err);
        alert('Error uploading file. Please try again.');
        setUploading(false);
        return;
      }
    }

    onSendMessage(inputText.trim(), fileData);
    
    // Reset Inputs
    setInputText('');
    setSelectedFile(null);
    setUploading(false);
    setUploadProgress('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // Reset typing
    if (isTypingRef.current) {
      isTypingRef.current = false;
      onTyping(activeRoom.id, false);
    }
  };

  if (!activeRoom) {
    return (
      <div style={{
        flex: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(8, 11, 17, 0.2)',
        color: 'var(--text-muted)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          padding: '40px',
          borderRadius: '24px',
          background: 'rgba(255,255,255,0.01)',
          border: '1px dashed var(--glass-border)',
          maxWidth: '360px',
          textAlign: 'center'
        }}>
          <Users size={48} color="var(--text-muted)" style={{ opacity: 0.5 }} />
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '6px', fontWeight: 600 }}>No Chat Selected</h3>
            <p style={{ fontSize: '0.85rem' }}>Select an existing conversation or discover users in the sidebar to start chatting!</p>
          </div>
        </div>
      </div>
    );
  }

  // Determine Room Details
  const isDirect = activeRoom.type === 'direct';
  let roomName = activeRoom.name;
  let roomSubtitle = 'Group conversation';
  let activeAvatar = 'avatar_purple';

  if (isDirect) {
    const otherUsername = activeRoom.members.find(m => m !== currentUser.username);
    const otherUser = users.find(u => u.username === otherUsername);
    roomName = otherUsername;
    activeAvatar = otherUser ? otherUser.avatar : 'avatar_purple';
    roomSubtitle = otherUser ? (otherUser.online ? 'online' : 'offline') : 'offline';
  } else {
    roomSubtitle = `${activeRoom.members.length} members`;
  }

  // Get active typing users in this specific room (excluding current user)
  const roomTypingUsers = (typingUsers[activeRoom.id] || []).filter(u => u !== currentUser.username);

  // Helper to format timestamp
  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div style={{
      flex: 1,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(8, 11, 17, 0.1)'
    }} className="animate-fade-in">
      
      {/* Header */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--glass-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(10, 14, 23, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            position: 'relative',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: isDirect ? getAvatarStyle(activeAvatar).bg : 'rgba(255,255,255,0.05)',
            border: !isDirect ? '1.5px dashed var(--glass-border)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.1rem'
          }}>
            {isDirect ? getAvatarStyle(activeAvatar).emoji : <Users size={20} color="var(--primary)" />}
            {isDirect && (
              <span className={`status-badge ${roomSubtitle === 'online' ? 'online' : 'offline'}`} style={{
                position: 'absolute',
                bottom: '-1px',
                right: '-1px',
                width: '12px',
                height: '12px'
              }} />
            )}
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>{roomName}</h2>
            <span style={{
              fontSize: '0.75rem',
              color: roomSubtitle === 'online' ? 'var(--online)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {roomSubtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Message Feed */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {messages.map((msg, index) => {
          const isOwn = msg.sender === currentUser.username;
          const senderUser = users.find(u => u.username === msg.sender);
          const senderAvatar = senderUser ? senderUser.avatar : 'avatar_purple';

          return (
            <div
              key={msg.id || index}
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '10px',
                justifyContent: isOwn ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                alignSelf: isOwn ? 'flex-end' : 'flex-start',
                animation: 'fadeIn 0.3s ease forwards'
              }}
            >
              {/* Profile Avatar (Left) */}
              {!isOwn && (
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: getAvatarStyle(senderAvatar).bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  flexShrink: 0,
                  boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                }} title={msg.sender}>
                  {getAvatarStyle(senderAvatar).emoji}
                </div>
              )}

              {/* Message Bubble Column */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                alignItems: isOwn ? 'flex-end' : 'flex-start'
              }}>
                {/* Sender Name in group chat */}
                {!isOwn && !isDirect && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '4px' }}>
                    {msg.sender}
                  </span>
                )}

                {/* Bubble */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '12px 16px',
                    borderRadius: isOwn ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: isOwn ? 'rgba(139, 92, 246, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                    border: isOwn ? '1px solid rgba(139, 92, 246, 0.4)' : '1px solid var(--glass-border)',
                    boxShadow: isOwn ? '0 4px 12px rgba(139, 92, 246, 0.15)' : '0 4px 12px rgba(0,0,0,0.1)',
                    maxWidth: '100%',
                    wordBreak: 'break-word'
                  }}
                >
                  {/* File Attachment Render */}
                  {msg.file && (
                    <div style={{ marginBottom: msg.text ? '10px' : '0', maxWidth: '300px' }}>
                      {msg.file.type === 'image' && (
                        <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden' }}>
                          <img
                            src={msg.file.url}
                            alt={msg.file.name}
                            style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block' }}
                          />
                          <a
                            href={msg.file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              position: 'absolute',
                              right: '8px',
                              bottom: '8px',
                              background: 'rgba(0,0,0,0.6)',
                              color: '#fff',
                              padding: '6px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="Open Full Image"
                          >
                            <Eye size={14} />
                          </a>
                        </div>
                      )}

                      {msg.file.type === 'video' && (
                        <video src={msg.file.url} controls style={{ width: '100%', borderRadius: '8px', maxHeight: '200px' }} />
                      )}

                      {msg.file.type === 'audio' && (
                        <audio src={msg.file.url} controls style={{ width: '100%', scale: '0.9' }} />
                      )}

                      {msg.file.type !== 'image' && msg.file.type !== 'video' && msg.file.type !== 'audio' && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          background: 'rgba(0,0,0,0.2)',
                          padding: '10px',
                          borderRadius: '8px',
                          border: '1px solid var(--glass-border)'
                        }}>
                          <FileText size={24} color="var(--primary)" />
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              textOverflow: 'ellipsis',
                              overflow: 'hidden',
                              whiteSpace: 'nowrap'
                            }}>
                              {msg.file.name}
                            </div>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>File shared</span>
                          </div>
                          <a
                            href={msg.file.url}
                            download={msg.file.name}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              color: 'var(--text-primary)',
                              background: 'rgba(255,255,255,0.05)',
                              padding: '6px',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Download size={14} />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Text Content */}
                  {msg.text && (
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                      {msg.text}
                    </p>
                  )}
                </div>

                {/* Message Timestamp */}
                <span style={{
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)',
                  alignSelf: isOwn ? 'flex-end' : 'flex-start',
                  marginTop: '2px',
                  padding: '0 4px'
                }}>
                  {formatTime(msg.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing & Upload Status Display */}
      <div style={{ padding: '0 24px', minHeight: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {roomTypingUsers.length > 0 && (
          <div style={{
            fontSize: '0.75rem',
            color: 'var(--primary)',
            fontStyle: 'italic',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            animation: 'fadeIn 0.2s ease'
          }}>
            <span style={{ display: 'inline-flex', gap: '2px' }}>
              <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', animation: 'bounce 1s infinite' }}></span>
              <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }}></span>
              <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }}></span>
            </span>
            {roomTypingUsers.join(', ')} {roomTypingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}
      </div>

      {/* Input Action Bar */}
      <div style={{
        padding: '16px 24px 24px 24px',
        borderTop: '1px solid var(--glass-border)',
        background: 'rgba(10, 14, 23, 0.4)'
      }}>
        {/* Selected File Preview Box */}
        {selectedFile && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            padding: '10px 16px',
            marginBottom: '12px',
            animation: 'fadeIn 0.2s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
              <Paperclip size={16} color="var(--primary)" />
              <span style={{
                fontSize: '0.8rem',
                fontWeight: 500,
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                maxWidth: '240px'
              }}>
                {selectedFile.name}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </div>
            <button
              onClick={handleRemoveFile}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Emoji Quick Picker Row */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '12px',
          overflowX: 'auto',
          paddingBottom: '2px'
        }}>
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleAddEmoji(emoji)}
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'all 0.2s',
                outline: 'none'
              }}
              className="list-item-hover"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Messaging Inputs Form */}
        <form onSubmit={handleSubmit} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          {/* File input (Hidden) */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {/* Attachment trigger */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="glass-btn-secondary"
            style={{
              padding: '12px',
              borderRadius: '12px',
              flexShrink: 0
            }}
            disabled={uploading}
            title="Attach file (Max 10MB)"
          >
            <Paperclip size={18} />
          </button>

          {/* Message text field */}
          <input
            type="text"
            placeholder={uploading ? uploadProgress : "Type your message here..."}
            value={inputText}
            onChange={handleInputChange}
            className="glass-input"
            style={{ flex: 1, padding: '12px 16px' }}
            disabled={uploading}
          />

          {/* Send Action Trigger */}
          <button
            type="submit"
            className="glass-btn"
            style={{
              padding: '12px 20px',
              borderRadius: '12px',
              flexShrink: 0
            }}
            disabled={uploading || (!inputText.trim() && !selectedFile)}
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
}
