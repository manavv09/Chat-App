import React, { useState } from 'react';
import { Plus, Search, MessageSquare, Users, LogOut, X, Check } from 'lucide-react';

export const getAvatarStyle = (avatarId) => {
  const gradients = {
    avatar_purple: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
    avatar_cyan: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    avatar_emerald: 'linear-gradient(135deg, #10b981, #14b8a6)',
    avatar_rose: 'linear-gradient(135deg, #f43f5e, #ec4899)',
    avatar_amber: 'linear-gradient(135deg, #f59e0b, #f97316)',
    avatar_sunset: 'linear-gradient(135deg, #f97316, #ef4444)'
  };
  const emojis = {
    avatar_purple: '💜',
    avatar_cyan: '🩵',
    avatar_emerald: '💚',
    avatar_rose: '🩷',
    avatar_amber: '💛',
    avatar_sunset: '🧡'
  };
  return {
    bg: gradients[avatarId] || 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
    emoji: emojis[avatarId] || '💬'
  };
};

export default function Sidebar({
  currentUser,
  rooms,
  users,
  activeRoom,
  setActiveRoom,
  onCreateRoom,
  onLogout
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  // Filter users that are not the current user
  const otherUsers = users.filter(u => u.username !== currentUser.username);

  // Search filter
  const filteredUsers = otherUsers.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRooms = rooms.filter(r => {
    if (r.type === 'direct') {
      const otherMember = r.members.find(m => m !== currentUser.username);
      return otherMember && otherMember.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return r.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleMemberToggle = (username) => {
    if (selectedMembers.includes(username)) {
      setSelectedMembers(selectedMembers.filter(m => m !== username));
    } else {
      setSelectedMembers([...selectedMembers, username]);
    }
  };

  const handleCreateGroupSubmit = (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    if (selectedMembers.length === 0) return;

    onCreateRoom({
      name: groupName.trim(),
      type: 'group',
      members: [currentUser.username, ...selectedMembers]
    });

    // Reset Form
    setGroupName('');
    setSelectedMembers([]);
    setShowCreateGroup(false);
  };

  // Start DM
  const handleStartDM = (user) => {
    onCreateRoom({
      type: 'direct',
      members: [currentUser.username, user.username]
    });
  };

  return (
    <div style={{
      width: 'var(--sidebar-width)',
      height: '100%',
      borderRight: '1px solid var(--glass-border)',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(10, 14, 23, 0.4)',
      position: 'relative'
    }}>
      {/* Current User Card */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid var(--glass-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            position: 'relative',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: getAvatarStyle(currentUser.avatar).bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
          }}>
            {getAvatarStyle(currentUser.avatar).emoji}
            <span className="status-badge online" style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px'
            }} />
          </div>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {currentUser.username}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--online)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              online
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          className="list-item-hover"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ padding: '16px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} color="var(--text-muted)" style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)'
          }} />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input"
            style={{
              width: '100%',
              paddingLeft: '38px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '0.85rem'
            }}
          />
        </div>
      </div>

      {/* Action Controls */}
      <div style={{
        padding: '0 16px 12px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Conversations
        </span>
        <button
          onClick={() => setShowCreateGroup(true)}
          style={{
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            color: 'var(--primary)',
            borderRadius: '8px',
            padding: '4px 8px',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.2s'
          }}
          className="list-item-hover"
        >
          <Plus size={14} />
          New Group
        </button>
      </div>

      {/* Chat Lists */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        padding: '0 8px 16px 8px'
      }}>
        {/* Rooms List */}
        {filteredRooms.map(room => {
          const isActive = activeRoom && activeRoom.id === room.id;
          const isDirect = room.type === 'direct';
          let displayName = room.name;
          let displayAvatar = 'avatar_purple';

          if (isDirect) {
            const otherUsername = room.members.find(m => m !== currentUser.username);
            const otherUser = users.find(u => u.username === otherUsername);
            displayName = otherUsername;
            displayAvatar = otherUser ? otherUser.avatar : 'avatar_purple';
          }

          const otherUsername = isDirect ? room.members.find(m => m !== currentUser.username) : null;
          const otherUser = otherUsername ? users.find(u => u.username === otherUsername) : null;
          const isOnline = otherUser ? otherUser.online : false;

          return (
            <div
              key={room.id}
              onClick={() => setActiveRoom(room)}
              className={`list-item-hover ${isActive ? 'active' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                borderRadius: '12px'
              }}
            >
              <div style={{
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: isDirect ? getAvatarStyle(displayAvatar).bg : 'rgba(255,255,255,0.05)',
                border: !isDirect ? '1.5px dashed var(--glass-border)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.9rem'
              }}>
                {isDirect ? getAvatarStyle(displayAvatar).emoji : <Users size={16} color="var(--primary)" />}
                {isDirect && (
                  <span className={`status-badge ${isOnline ? 'online' : 'offline'}`} style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px'
                  }} />
                )}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {room.type === 'group' ? `${room.members.length} members` : isOnline ? 'online' : 'offline'}
                </div>
              </div>
            </div>
          );
        })}

        {/* Directory (Other registered users you haven't chatted with yet) */}
        {filteredUsers.length > 0 && (
          <>
            <div style={{
              padding: '16px 8px 8px 8px',
              fontSize: '0.7rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              Discover People
            </div>
            {filteredUsers.map(user => {
              // Check if a direct room with this user already exists
              const dmExists = rooms.some(r => r.type === 'direct' && r.members.includes(user.username));
              if (dmExists) return null;

              return (
                <div
                  key={user.username}
                  onClick={() => handleStartDM(user)}
                  className="list-item-hover"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '12px'
                  }}
                >
                  <div style={{
                    position: 'relative',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: getAvatarStyle(user.avatar).bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem'
                  }}>
                    {getAvatarStyle(user.avatar).emoji}
                    <span className={`status-badge ${user.online ? 'online' : 'offline'}`} style={{
                      position: 'absolute',
                      bottom: '-1px',
                      right: '-1px'
                    }} />
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.username}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Create Group Modal Backdrop */}
      {showCreateGroup && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(8, 11, 17, 0.9)',
          backdropFilter: 'blur(8px)',
          padding: '24px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }} className="animate-fade-in">
          <div className="glass-panel" style={{
            padding: '24px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '1.1rem'
              }}>
                Create Group Chat
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateGroup(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGroupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Group Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Project Team"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="glass-input"
                  style={{ width: '100%', padding: '10px 14px', fontSize: '0.9rem' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Select Members (Minimum 1)
                </label>
                <div style={{
                  maxHeight: '160px',
                  overflowY: 'auto',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  background: 'rgba(0,0,0,0.2)'
                }}>
                  {otherUsers.map(user => {
                    const isSelected = selectedMembers.includes(user.username);
                    return (
                      <div
                        key={user.username}
                        onClick={() => handleMemberToggle(user.username)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(139, 92, 246, 0.1)' : 'transparent'
                        }}
                        className="list-item-hover"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: getAvatarStyle(user.avatar).bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.65rem'
                          }}>
                            {getAvatarStyle(user.avatar).emoji}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: isSelected ? '#fff' : 'var(--text-primary)' }}>
                            {user.username}
                          </span>
                        </div>
                        <div style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '4px',
                          border: '1.5px solid var(--glass-border)',
                          borderColor: isSelected ? 'var(--primary)' : 'var(--glass-border)',
                          background: isSelected ? 'var(--primary)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {isSelected && <Check size={12} color="#fff" />}
                        </div>
                      </div>
                    );
                  })}
                  {otherUsers.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '12px' }}>
                      No other registered users.
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="glass-btn"
                style={{ width: '100%', marginTop: '8px', padding: '10px' }}
                disabled={!groupName.trim() || selectedMembers.length === 0}
              >
                Create Group
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
