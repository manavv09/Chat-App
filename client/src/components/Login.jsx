import React, { useState } from 'react';
import { MessageSquare, ArrowRight, User } from 'lucide-react';

const AVATARS = [
  { id: 'avatar_purple', label: '💜 Purple', gradient: 'from-purple-500 to-indigo-600', color: '#8b5cf6' },
  { id: 'avatar_cyan', label: '🩵 Cyan', gradient: 'from-cyan-400 to-blue-500', color: '#06b6d4' },
  { id: 'avatar_emerald', label: '💚 Emerald', gradient: 'from-emerald-400 to-teal-600', color: '#10b981' },
  { id: 'avatar_rose', label: '🩷 Rose', gradient: 'from-rose-400 to-pink-600', color: '#f43f5e' },
  { id: 'avatar_amber', label: '💛 Amber', gradient: 'from-amber-400 to-orange-500', color: '#f59e0b' },
  { id: 'avatar_sunset', label: '🧡 Sunset', gradient: 'from-orange-500 to-red-600', color: '#ef4444' }
];

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].id);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    if (username.trim().length < 2) {
      setError('Username must be at least 2 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:5055/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          avatar: selectedAvatar
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{
      width: '100%',
      maxWidth: '440px',
      padding: '20px'
    }}>
      <div className="glass-panel" style={{
        padding: '40px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        animation: 'pulseGlow 6s infinite alternate'
      }}>
        {/* Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
          marginBottom: '20px',
          boxShadow: '0 8px 24px var(--primary-glow)'
        }}>
          <MessageSquare size={32} color="#fff" />
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '2rem',
          fontWeight: 700,
          textAlign: 'center',
          marginBottom: '8px',
          background: 'linear-gradient(to right, #ffffff, #9ca3af)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Welcome to Antichat
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          textAlign: 'center',
          marginBottom: '32px'
        }}>
          Connect in real-time with beautiful simplicity
        </p>

        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Username Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Choose your username
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="var(--text-muted)" style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)'
              }} />
              <input
                type="text"
                placeholder="e.g. alex_dev"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="glass-input"
                style={{
                  width: '100%',
                  paddingLeft: '44px'
                }}
                disabled={loading}
              />
            </div>
          </div>

          {/* Avatar Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Select an Avatar Profile
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginTop: '4px'
            }}>
              {AVATARS.map((avatar) => {
                const isSelected = selectedAvatar === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar.id)}
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: isSelected ? `2px solid ${avatar.color}` : '1.5px solid var(--glass-border)',
                      borderRadius: '12px',
                      padding: '12px 8px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.2s ease',
                      boxShadow: isSelected ? `0 0 12px ${avatar.color}33` : 'none',
                      transform: isSelected ? 'scale(1.05)' : 'none'
                    }}
                  >
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${avatar.gradient.replace('from-', '').replace('to-', '')})`,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      color: '#fff',
                      fontSize: '0.8rem'
                    }}>
                      {avatar.label.substring(0, 2)}
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      color: isSelected ? '#fff' : 'var(--text-secondary)',
                      fontWeight: isSelected ? 600 : 400
                    }}>
                      {avatar.label.substring(2)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div style={{
              color: 'var(--accent)',
              fontSize: '0.85rem',
              textAlign: 'center',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              borderRadius: '8px',
              padding: '10px'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="glass-btn"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Entering...' : 'Join Chat'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
