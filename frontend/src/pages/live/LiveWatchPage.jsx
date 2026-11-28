import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Radio,
  Users,
  Heart,
  Flag,
  Send,
  ShieldAlert,
  Trash2,
  Maximize2,
  Gamepad2
} from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const LiveWatchPage = () => {
  const { streamId } = useParams();
  const [stream, setStream] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [chatError, setChatError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate content');
  const [reportStatus, setReportStatus] = useState('');
  const [webrtcConnected, setWebrtcConnected] = useState(false);

  const videoRef = useRef(null);
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const viewerSessionIdRef = useRef(null);

  const token = localStorage.getItem('elvooriq_token');
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('elvooriq_user') || 'null');
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    const loadStream = async () => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`${API_URL}/api/live/streams/${streamId}`, { headers });
        const json = await res.json();
        if (json.success) {
          setStream(json.stream);
          setIsFollowing(json.isFollowing);
          setViewerCount(json.stream.viewerCount || 0);
          setMessages(json.stream.chatMessages || []);
        }
      } catch (err) {
        console.error('Failed to load stream:', err);
      }
    };
    loadStream();
  }, [streamId, token]);

  useEffect(() => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    fetch(`${API_URL}/api/live/streams/${streamId}/join`, {
      method: 'POST',
      headers,
      body: JSON.stringify({})
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          viewerSessionIdRef.current = d.viewerSessionId;
          setViewerCount(d.viewerCount);
        }
      })
      .catch(() => {});

    const socket = io(`${API_URL}/live`, {
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join-session', streamId);
      socket.emit('webrtc-viewer-join', { sessionId: streamId });
    });

    socket.on('webrtc-host-available', () => {
      socket.emit('webrtc-viewer-join', { sessionId: streamId });
    });

    socket.on('webrtc-offer', async ({ fromSocketId, offer }) => {
      try {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });
        pcRef.current = pc;

        pc.ontrack = (event) => {
          if (videoRef.current && event.streams[0]) {
            videoRef.current.srcObject = event.streams[0];
            setWebrtcConnected(true);
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('webrtc-ice-candidate', { targetSocketId: fromSocketId, candidate: event.candidate });
          }
        };

        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc-answer', { targetSocketId: fromSocketId, answer });
      } catch (err) {
        console.error('WebRTC viewer setup error:', err);
      }
    });

    socket.on('webrtc-ice-candidate', async ({ candidate }) => {
      try {
        if (pcRef.current && candidate) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch (_) {}
    });

    socket.on('viewer-count', ({ viewerCount: count }) => {
      setViewerCount(count);
    });

    socket.on('chat-message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('chat-message-deleted', ({ messageId }) => {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    });

    socket.on('chat-error', ({ message }) => {
      setChatError(message);
      setTimeout(() => setChatError(''), 3000);
    });

    socket.on('stream-ended', () => {
      setStream((prev) => (prev ? { ...prev, status: 'ended' } : prev));
      setWebrtcConnected(false);
    });

    return () => {
      fetch(`${API_URL}/api/live/streams/${streamId}/leave`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ viewerSessionId: viewerSessionIdRef.current })
      }).catch(() => {});
      socket.emit('leave-session', streamId);
      socket.disconnect();
      if (pcRef.current) pcRef.current.close();
    };
  }, [streamId, token]);

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatText.trim() || !socketRef.current) return;
    if (!token) {
      setChatError('Please sign in to participate in live chat.');
      return;
    }
    socketRef.current.emit('chat-message', { sessionId: streamId, message: chatText });
    setChatText('');
  };

  const handleFollow = async () => {
    if (!token || !stream?.userId) return;
    const res = await fetch(`${API_URL}/api/live/creators/${stream.userId}/follow`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) setIsFollowing(json.following);
  };

  const handleReport = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/live/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        targetType: 'STREAM',
        targetId: streamId,
        streamSessionId: streamId,
        reason: reportReason
      })
    });
    const json = await res.json();
    if (json.success) {
      setReportStatus('Report submitted to our moderation team.');
      setTimeout(() => {
        setReportOpen(false);
        setReportStatus('');
      }, 1500);
    }
  };

  const canModerate =
    currentUser &&
    (currentUser.role === 'ADMIN' || currentUser.role === 'EMPLOYEE' || currentUser.id === stream?.userId);

  return (
    <LiveLayout>
      <div className="el-theater-grid">
        {/* LEFT: Video Player & Stream Info */}
        <div>
          <div className="el-video-stage">
            <video ref={videoRef} autoPlay playsInline controls style={{ display: webrtcConnected ? 'block' : 'none' }} />
            {!webrtcConnected && (
              <div style={{ textAlign: 'center', padding: 32 }}>
                <Radio size={44} color="#E66B4E" style={{ marginBottom: 12 }} />
                <h2 style={{ margin: '0 0 8px', fontFamily: 'Manrope, sans-serif' }}>
                  {stream?.status === 'live'
                    ? 'Connecting to Live WebRTC Broadcast...'
                    : stream?.status === 'ended'
                    ? 'Broadcast Has Ended'
                    : 'Waiting for Creator to Go Live'}
                </h2>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                  {stream?.title || 'Loading session details...'}
                </p>
              </div>
            )}
            {stream?.status === 'live' && (
              <span className="el-tag-live">
                <span className="el-live-pulse" /> LIVE
              </span>
            )}
            <button
              className="el-btn-ghost"
              style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(25,23,31,0.8)' }}
              onClick={() => videoRef.current?.requestFullscreen?.()}
              aria-label="Fullscreen"
            >
              <Maximize2 size={15} />
            </button>
          </div>

          <div className="el-card" style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <span className="el-badge el-badge-persimmon">{stream?.category || 'Live'}</span>
                  <span className="el-badge">
                    <Users size={13} /> {viewerCount} watching
                  </span>
                </div>
                <h1 style={{ margin: '0 0 6px', fontFamily: 'Manrope, sans-serif', fontSize: '1.45rem' }}>
                  {stream?.title || 'Live Stream'}
                </h1>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                  {stream?.description || 'Interactive creator session on Elvooriq Live.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {token && (
                  <button
                    className={isFollowing ? 'el-btn-secondary' : 'el-btn-primary'}
                    onClick={handleFollow}
                  >
                    <Heart size={15} /> {isFollowing ? 'Following' : 'Follow Creator'}
                  </button>
                )}
                <Link to="/live/games" className="el-btn-secondary">
                  <Gamepad2 size={15} /> Play Zone
                </Link>
                <button className="el-btn-ghost" onClick={() => setReportOpen(!reportOpen)}>
                  <Flag size={15} /> Report
                </button>
              </div>
            </div>

            {stream?.user && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    background: '#33283F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    color: '#E66B4E'
                  }}
                >
                  {(stream.user.fullName || 'C').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <strong>{stream.user.fullName}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-success)' }}>
                    {stream.user.niche || 'Creator'} • {stream.user._count?.followers || 0} followers
                  </div>
                </div>
              </div>
            )}

            {reportOpen && (
              <form onSubmit={handleReport} style={{ marginTop: 16, padding: 14, borderRadius: 12, background: 'var(--color-bg-darker)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <ShieldAlert size={16} color="#E66B4E" />
                  <strong>Report Stream or Behavior</strong>
                </div>
                <select className="el-select" value={reportReason} onChange={(e) => setReportReason(e.target.value)} style={{ marginBottom: 10 }}>
                  <option value="Inappropriate content">Inappropriate content</option>
                  <option value="Harassment or hate speech">Harassment or hate speech</option>
                  <option value="Spam or misleading claims">Spam or misleading claims</option>
                  <option value="Prohibited gambling/wagering solicitation">Prohibited gambling/wagering solicitation</option>
                </select>
                <button type="submit" className="el-btn-primary">Submit Report</button>
                {reportStatus && <span style={{ marginLeft: 12, color: 'var(--color-success)', fontSize: '0.86rem' }}>{reportStatus}</span>}
              </form>
            )}
          </div>
        </div>

        {/* RIGHT: Real-time Moderated Chat */}
        <aside className="el-chat-panel">
          <div className="el-chat-header">
            <strong style={{ fontFamily: 'Manrope, sans-serif' }}>Live Stream Chat</strong>
            <span className="el-badge el-badge-sage">Moderated</span>
          </div>

          <div className="el-chat-messages">
            {messages.length === 0 ? (
              <div style={{ color: 'var(--color-success)', fontSize: '0.85rem', textAlign: 'center', marginTop: 24 }}>
                Welcome to the chat! Be respectful and follow community guidelines.
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`el-chat-msg ${m.isAnnouncement ? 'announcement' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 600, color: m.isAnnouncement ? '#E66B4E' : 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                      {m.user?.fullName || 'Viewer'}
                    </span>
                    {canModerate && (
                      <button
                        onClick={() => socketRef.current?.emit('moderate-message', { sessionId: streamId, messageId: m.id })}
                        style={{ background: 'none', border: 'none', color: 'var(--color-success)', cursor: 'pointer', padding: 2 }}
                        title="Delete message"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <div style={{ marginTop: 3 }}>{m.message}</div>
                </div>
              ))
            )}
          </div>

          {chatError && (
            <div style={{ padding: '6px 14px', color: '#E66B4E', fontSize: '0.8rem' }}>{chatError}</div>
          )}

          <form className="el-chat-input-row" onSubmit={sendChat}>
            <input
              type="text"
              className="el-input"
              placeholder={token ? 'Send a message...' : 'Sign in to chat...'}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
            />
            <button type="submit" className="el-btn-primary" style={{ padding: '10px 14px' }}>
              <Send size={16} />
            </button>
          </form>
        </aside>
      </div>
    </LiveLayout>
  );
};

export default LiveWatchPage;
