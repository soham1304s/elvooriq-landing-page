import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  Radio,
  Square,
  Calendar,
  BarChart3,
  Send,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const CreatorStudioPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Creator Talk & Q&A');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');

  const [activeSession, setActiveSession] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [camEnabled, setCamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [myStreams, setMyStreams] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [analytics, setAnalytics] = useState({
    totalStreams: 0,
    totalStreamingHours: 0,
    peakViewers: 0,
    followersCount: 0,
    totalChatMessages: 0
  });
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [feedback, setFeedback] = useState('');

  const videoRef = useRef(null);
  const localStreamRef = useRef(null);
  const socketRef = useRef(null);
  const peerConnectionsRef = useRef(new Map());

  const token = localStorage.getItem('elvooriq_token');

  const loadMyStreams = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/live/my-streams`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) {
        setMyStreams(json.sessions || []);
        setScheduled(json.scheduled || []);
        setAnalytics(json.analytics || {});
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMyStreams();
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (socketRef.current) socketRef.current.disconnect();
      peerConnectionsRef.current.forEach((pc) => pc.close());
    };
  }, []);

  useEffect(() => {
    if (!isLive) {
      setElapsedSec(0);
      return;
    }
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isLive]);

  const startCameraPreview = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = media;
      if (videoRef.current) {
        videoRef.current.srcObject = media;
      }
      setFeedback('Camera and microphone preview active.');
    } catch (err) {
      setFeedback(`Camera/Mic access error: ${err.message}`);
    }
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks?.()[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamEnabled(track.enabled);
    }
  };

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks?.()[0];
    if (track) {
      track.enabled = !track.enabled;
      setMicEnabled(track.enabled);
    }
  };

  const handleCreateAndGoLive = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (!localStreamRef.current) {
      await startCameraPreview();
    }

    const createRes = await fetch(`${API_URL}/api/live/streams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, description, category, thumbnailUrl, streamMode: 'webrtc' })
    });
    const createJson = await createRes.json();
    if (!createJson.success) {
      setFeedback(createJson.message || 'Failed to create stream');
      return;
    }

    const session = createJson.session;
    setActiveSession(session);

    // Connect Socket.IO WebRTC Host Signaling + Chat
    const socket = io(`${API_URL}/live`, {
      auth: { token },
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join-session', session.id);
      socket.emit('webrtc-host-ready', { sessionId: session.id });
    });

    socket.on('webrtc-viewer-joined', async ({ viewerSocketId }) => {
      if (!localStreamRef.current) return;
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      peerConnectionsRef.current.set(viewerSocketId, pc);

      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc-ice-candidate', { targetSocketId: viewerSocketId, candidate: event.candidate });
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('webrtc-offer', { targetSocketId: viewerSocketId, offer });
    });

    socket.on('webrtc-answer', async ({ fromSocketId, answer }) => {
      const pc = peerConnectionsRef.current.get(fromSocketId);
      if (pc && answer) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socket.on('webrtc-ice-candidate', async ({ fromSocketId, candidate }) => {
      const pc = peerConnectionsRef.current.get(fromSocketId);
      if (pc && candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      }
    });

    socket.on('viewer-count', ({ viewerCount: count }) => setViewerCount(count));
    socket.on('chat-message', (msg) => setChatMessages((prev) => [...prev, msg]));

    const startRes = await fetch(`${API_URL}/api/live/streams/${session.id}/start`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const startJson = await startRes.json();
    if (startJson.success) {
      setIsLive(true);
      setFeedback('You are now LIVE! Share your watch link with your community.');
      loadMyStreams();
    }
  };

  const handleEndBroadcast = async () => {
    if (!activeSession) return;
    await fetch(`${API_URL}/api/live/streams/${activeSession.id}/end`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason: 'host_ended' })
    });
    setIsLive(false);
    setFeedback('Broadcast ended and session analytics saved.');
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    if (socketRef.current) socketRef.current.disconnect();
    loadMyStreams();
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/live/schedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: scheduleTitle, scheduledFor })
    });
    const json = await res.json();
    if (json.success) {
      setScheduleTitle('');
      setScheduledFor('');
      setFeedback('Upcoming broadcast scheduled!');
      loadMyStreams();
    }
  };

  const sendHostChat = (e) => {
    e.preventDefault();
    if (!chatText.trim() || !socketRef.current || !activeSession) return;
    socketRef.current.emit('chat-message', {
      sessionId: activeSession.id,
      message: chatText,
      isAnnouncement: true
    });
    setChatText('');
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <Video size={14} /> CREATOR LIVE STUDIO
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.1rem', marginBottom: 6 }}>
            Broadcast <span>Control Room</span>
          </h1>
          <p className="el-section-sub">Configure camera/mic, go live via WebRTC, schedule streams, and track real session analytics.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/creator/earnings" className="el-btn-secondary">Contracted Earnings</Link>
          <Link to="/dashboard" className="el-btn-ghost">Creator Portal</Link>
        </div>
      </div>

      {feedback && (
        <div className="el-card" style={{ borderColor: 'var(--color-success)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color="var(--color-success)" />
          <span>{feedback}</span>
          {activeSession && (
            <Link to={`/live/${activeSession.id}`} className="el-btn-ghost" style={{ marginLeft: 'auto' }}>
              Open Watch Page <ExternalLink size={14} />
            </Link>
          )}
        </div>
      )}

      {/* Real Creator Analytics Row */}
      <div className="el-card-grid" style={{ marginBottom: 24 }}>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>TOTAL STREAMS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>{analytics.totalStreams || 0}</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>STREAMING HOURS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>{analytics.totalStreamingHours || 0} hrs</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>PEAK VIEWERS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif', color: '#E66B4E' }}>{analytics.peakViewers || 0}</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>FOLLOWERS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif', color: 'var(--color-success)' }}>{analytics.followersCount || 0}</div>
        </div>
      </div>

      <div className="el-theater-grid">
        {/* Studio Video Preview + Setup Form */}
        <div>
          <div className="el-video-stage">
            <video ref={videoRef} autoPlay muted playsInline />
            {isLive && (
              <span className="el-tag-live">
                <span className="el-live-pulse" /> LIVE • {formatTimer(elapsedSec)} • {viewerCount} viewers
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button type="button" className="el-btn-secondary" onClick={startCameraPreview}>
              <Video size={16} /> Preview Camera &amp; Mic
            </button>
            <button type="button" className="el-btn-ghost" onClick={toggleCam}>
              {camEnabled ? <Video size={16} /> : <VideoOff size={16} />} {camEnabled ? 'Cam On' : 'Cam Off'}
            </button>
            <button type="button" className="el-btn-ghost" onClick={toggleMic}>
              {micEnabled ? <Mic size={16} /> : <MicOff size={16} />} {micEnabled ? 'Mic On' : 'Mic Off'}
            </button>
            {isLive && (
              <button type="button" className="el-btn-primary" onClick={handleEndBroadcast} style={{ marginLeft: 'auto' }}>
                <Square size={15} /> End Broadcast
              </button>
            )}
          </div>

          <form className="el-card" onSubmit={handleCreateAndGoLive} style={{ marginTop: 18 }}>
            <h3 style={{ marginTop: 0, fontFamily: 'Manrope, sans-serif' }}>Stream Details &amp; Go Live</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <input className="el-input" placeholder="Stream Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
              <select className="el-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Creator Talk & Q&A">Creator Talk &amp; Q&amp;A</option>
                <option value="Live Music & Art">Live Music &amp; Art</option>
                <option value="Tech & Studio Craft">Tech &amp; Studio Craft</option>
                <option value="Interactive Trivia">Interactive Trivia</option>
                <option value="Lifestyle & Wellness">Lifestyle &amp; Wellness</option>
                <option value="Co-Working & Study">Co-Working &amp; Study</option>
              </select>
            </div>
            <input className="el-input" placeholder="Thumbnail Image URL (optional)" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} style={{ marginBottom: 12 }} />
            <textarea className="el-textarea" rows={2} placeholder="Stream description for viewers..." value={description} onChange={(e) => setDescription(e.target.value)} style={{ marginBottom: 14 }} />
            <button type="submit" className="el-btn-primary" disabled={isLive}>
              <Radio size={16} /> {isLive ? 'Broadcasting Live' : 'Start Live Broadcast'}
            </button>
          </form>

          <form className="el-card" onSubmit={handleSchedule} style={{ marginTop: 18 }}>
            <h3 style={{ marginTop: 0, fontFamily: 'Manrope, sans-serif', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={18} color="#E66B4E" /> Schedule Future Broadcast
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10 }}>
              <input className="el-input" placeholder="Upcoming Stream Title" required value={scheduleTitle} onChange={(e) => setScheduleTitle(e.target.value)} />
              <input type="datetime-local" className="el-input" required value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} />
              <button type="submit" className="el-btn-secondary">Schedule</button>
            </div>
          </form>
        </div>

        {/* Studio Host Chat */}
        <aside className="el-chat-panel">
          <div className="el-chat-header">
            <strong style={{ fontFamily: 'Manrope, sans-serif' }}>Studio Host Chat</strong>
            <span className="el-badge">{isLive ? 'Connected' : 'Standby'}</span>
          </div>
          <div className="el-chat-messages">
            {chatMessages.map((m) => (
              <div key={m.id} className={`el-chat-msg ${m.isAnnouncement ? 'announcement' : ''}`}>
                <strong style={{ fontSize: '0.8rem', color: '#E66B4E' }}>{m.user?.fullName || 'Host'}</strong>
                <div>{m.message}</div>
              </div>
            ))}
          </div>
          <form className="el-chat-input-row" onSubmit={sendHostChat}>
            <input className="el-input" placeholder="Post host announcement..." value={chatText} onChange={(e) => setChatText(e.target.value)} />
            <button type="submit" className="el-btn-primary" style={{ padding: '10px 14px' }}>
              <Send size={16} />
            </button>
          </form>
        </aside>
      </div>

      {/* My Past & Scheduled Streams */}
      <div className="el-section-head">
        <div>
          <h2 className="el-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={18} color="#E66B4E" /> My Stream History
          </h2>
        </div>
      </div>
      <div className="el-table-wrap">
        <table className="el-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Peak Viewers</th>
              <th>Chat Messages</th>
            </tr>
          </thead>
          <tbody>
            {myStreams.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
                  No stream sessions recorded yet.
                </td>
              </tr>
            ) : (
              myStreams.map((s) => (
                <tr key={s.id}>
                  <td><Link to={`/live/${s.id}`} style={{ color: 'var(--color-text-primary)' }}>{s.title}</Link></td>
                  <td>{s.category}</td>
                  <td><span className="el-badge">{s.status}</span></td>
                  <td>{s.peakViewers || 0}</td>
                  <td>{s._count?.chatMessages || 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </LiveLayout>
  );
};

export default CreatorStudioPage;
