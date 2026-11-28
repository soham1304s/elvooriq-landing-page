import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Radio,
  Gamepad2,
  Trophy,
  Calendar,
  Users,
  Video,
  ShieldCheck,
  ArrowRight,
  Play,
  Sparkles
} from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const LiveExplorePage = () => {
  const [data, setData] = useState({
    categories: [],
    liveStreams: [],
    scheduledStreams: [],
    pastStreams: [],
    creators: [],
    featuredChallenges: []
  });
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDiscovery = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/live/discover?category=${encodeURIComponent(selectedCategory)}`);
        const json = await res.json();
        if (json.success) {
          setData(json);
        }
      } catch (err) {
        console.error('Failed to load Elvooriq Live discovery:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDiscovery();
  }, [selectedCategory]);

  return (
    <LiveLayout>
      {/* Hero Banner */}
      <motion.section
        className="el-live-hero"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="el-live-hero-grid">
          <div>
            <div className="el-live-eyebrow">
              <Radio size={14} /> ELVOORIQ LIVE • INTERACTIVE CREATOR PLATFORM
            </div>
            <h1 className="el-live-h1">
              DON&apos;T JUST WATCH. <span>BE PART OF IT.</span>
            </h1>
            <p className="el-live-subtitle">
              Stream live with real-time audience chat, play free social mini-games, join creator-led challenges, and build lasting digital communities.
            </p>
            <div className="el-live-cta-row">
              <Link to="/live/games" className="el-btn-primary">
                <Gamepad2 size={17} /> Enter Play Zone (Free)
              </Link>
              <Link to="/live/challenges" className="el-btn-secondary">
                <Trophy size={17} /> Challenge Arena
              </Link>
              <Link to="/creator/studio" className="el-btn-ghost">
                <Video size={16} /> Launch Creator Studio
              </Link>
            </div>
          </div>

          <div className="el-live-hero-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <ShieldCheck size={20} color="var(--color-success)" />
              <strong style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1rem' }}>
                Community-First &amp; Compliant
              </strong>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
              <li>100% free-to-play interactive games — zero entry fees, zero wagering</li>
              <li>Server-validated leaderboards, badges, and certificates</li>
              <li>Real-time moderated chat &amp; creator safety controls</li>
              <li>Separate contractual compensation &amp; invoicing for approved creator campaigns</li>
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Category Filter Pills */}
      <div className="el-live-pill-row">
        <button
          className={`el-pill ${selectedCategory === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('ALL')}
        >
          All Categories
        </button>
        {(data.categories || []).map((cat) => (
          <button
            key={cat}
            className={`el-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Currently Live Section */}
      <div className="el-section-head">
        <div>
          <h2 className="el-section-title">Currently Live</h2>
          <p className="el-section-sub">Real-time broadcasts active right now on Elvooriq Live.</p>
        </div>
        <Link to="/creator/studio" className="el-btn-ghost">
          Start Your Broadcast <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="el-card" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Loading live broadcasts...
        </div>
      ) : data.liveStreams.length === 0 ? (
        <div className="el-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h3 style={{ margin: '0 0 6px', fontFamily: 'Manrope, sans-serif' }}>No Creators Currently Live</h3>
            <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              Be the first to start a live session from Creator Studio, or jump into the Play Zone and Challenge Arena right now.
            </p>
          </div>
          <Link to="/creator/studio" className="el-btn-primary">
            <Video size={16} /> Go Live Now
          </Link>
        </div>
      ) : (
        <div className="el-card-grid">
          {data.liveStreams.map((stream) => (
            <Link key={stream.id} to={`/live/${stream.id}`} className="el-card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="el-stream-thumb">
                {stream.thumbnailUrl ? (
                  <img src={stream.thumbnailUrl} alt={stream.title} />
                ) : (
                  <Play size={38} color="#E66B4E" />
                )}
                <span className="el-tag-live">
                  <span className="el-live-pulse" /> LIVE
                </span>
                <span className="el-tag-viewers">{stream.viewerCount || 0} watching</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="el-badge">{stream.category || 'Live'}</span>
              </div>
              <h3 style={{ margin: '6px 0', fontFamily: 'Manrope, sans-serif', fontSize: '1.05rem' }}>{stream.title}</h3>
              <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                {stream.user?.fullName} {stream.user?.handle ? `(@${stream.user.handle})` : ''}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Interactive Play Zone & Challenge Arena Highlights */}
      <div className="el-section-head">
        <div>
          <h2 className="el-section-title">Featured Challenges &amp; Free Play Zone</h2>
          <p className="el-section-sub">Join community challenges or test your skills in 5 free social mini-games.</p>
        </div>
        <Link to="/live/challenges" className="el-btn-ghost">
          View All Challenges <ArrowRight size={14} />
        </Link>
      </div>

      <div className="el-card-grid">
        <Link to="/live/games" className="el-card" style={{ textDecoration: 'none', color: 'inherit', borderColor: 'rgba(230, 107, 78, 0.45)' }}>
          <span className="el-badge el-badge-persimmon" style={{ marginBottom: 12 }}>
            <Sparkles size={13} /> 5 FREE MINI-GAMES
          </span>
          <h3 style={{ margin: '0 0 8px', fontFamily: 'Manrope, sans-serif' }}>Interactive Play Zone</h3>
          <p style={{ margin: '0 0 14px', color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>
            Play Quick Quiz, Word Challenge, Creator Trivia, Reaction Challenge, and Team Challenge with server-verified leaderboards.
          </p>
          <span style={{ color: '#E66B4E', fontWeight: 600, fontSize: '0.88rem' }}>Play Now →</span>
        </Link>

        {data.featuredChallenges.map((ch) => (
          <Link key={ch.id} to="/live/challenges" className="el-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="el-badge el-badge-sage" style={{ marginBottom: 12 }}>
              <Trophy size={13} /> {ch.category}
            </span>
            <h3 style={{ margin: '0 0 8px', fontFamily: 'Manrope, sans-serif' }}>{ch.title}</h3>
            <p style={{ margin: '0 0 14px', color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>
              {ch.description}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--color-success)' }}>
              <span>{ch._count?.participants || 0} joined</span>
              <span>{ch.rewardType.replace('_', ' ')}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Upcoming Scheduled & Recent Replays */}
      {(data.scheduledStreams.length > 0 || data.pastStreams.length > 0) && (
        <>
          <div className="el-section-head">
            <div>
              <h2 className="el-section-title">Upcoming &amp; Recent Sessions</h2>
              <p className="el-section-sub">Scheduled broadcasts and completed community streams.</p>
            </div>
          </div>
          <div className="el-card-grid">
            {data.scheduledStreams.map((sch) => (
              <div key={sch.id} className="el-card">
                <span className="el-badge" style={{ marginBottom: 10 }}>
                  <Calendar size={13} /> Scheduled
                </span>
                <h3 style={{ margin: '0 0 6px', fontFamily: 'Manrope, sans-serif', fontSize: '1.02rem' }}>{sch.title}</h3>
                <p style={{ margin: '0 0 8px', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  Host: {sch.user?.fullName || 'Creator'}
                </p>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-success)' }}>
                  {new Date(sch.scheduledFor).toLocaleString()}
                </div>
              </div>
            ))}
            {data.pastStreams.map((past) => (
              <Link key={past.id} to={`/live/${past.id}`} className="el-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span className="el-badge" style={{ marginBottom: 10 }}>Completed Stream</span>
                <h3 style={{ margin: '0 0 6px', fontFamily: 'Manrope, sans-serif', fontSize: '1.02rem' }}>{past.title}</h3>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  {past.user?.fullName} • Peak {past.peakViewers || 0} viewers
                </p>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* Active Creators Directory Preview */}
      {data.creators.length > 0 && (
        <>
          <div className="el-section-head">
            <div>
              <h2 className="el-section-title">Verified Creators</h2>
              <p className="el-section-sub">Active creators registered on Elvooriq.</p>
            </div>
            <Link to="/live/creators" className="el-btn-ghost">
              <Users size={14} /> View All Creators
            </Link>
          </div>
          <div className="el-card-grid">
            {data.creators.slice(0, 6).map((c) => (
              <div key={c.id} className="el-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: '#33283F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: '#E66B4E'
                    }}
                  >
                    {(c.fullName || 'C').slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontFamily: 'Manrope, sans-serif' }}>{c.fullName}</h4>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      {c.niche || c.platform || 'Creator'} • {c._count?.followers || 0} followers
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </LiveLayout>
  );
};

export default LiveExplorePage;
