import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  ShieldCheck,
  Upload,
  User,
  Monitor,
  Sun,
  Moon,
  LayoutDashboard,
  Sparkles,
  Heart,
  Layers,
  Plus,
  ExternalLink
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import logoImg from '../assets/logo.png';
import './CreatorPortal.css';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const DOC_CATEGORIES = [
  { type: 'IDENTITY_CARD', label: 'Government Photo ID' },
  { type: 'TAX_DOCUMENT', label: 'Tax Identification (PAN / W-9)' },
  { type: 'BANK_DETAILS', label: 'Payout Bank Verification' },
  { type: 'ADDRESS_PROOF', label: 'Current Address Proof' },
  { type: 'SIGNED_NDA', label: 'Representation Acknowledgment' },
  { type: 'PORTFOLIO_LINK', label: 'Channel / Media Kit PDF' }
];

const CreatorPortal = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('elvooriq_user') || 'null');
    } catch {
      return null;
    }
  });
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    country: '',
    platform: '',
    niche: '',
    socialUrl: '',
    whatsapp: '',
    bio: ''
  });
  const [documents, setDocuments] = useState([]);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [offer, setOffer] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [creations, setCreations] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [newCreation, setNewCreation] = useState({
    title: '',
    category: 'CREATOR_ECONOMY',
    contentType: 'ARTICLE',
    summary: '',
    content: ''
  });
  const [newTier, setNewTier] = useState({
    name: '',
    monthlyPrice: '499',
    description: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingType, setUploadingType] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const token = localStorage.getItem('elvooriq_token');

  const fetchPortalData = useCallback(async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const meRes = await fetch(`${API_URL}/api/auth/me`, { headers });
      if (meRes.status === 401) {
        localStorage.removeItem('elvooriq_token');
        localStorage.removeItem('elvooriq_user');
        navigate('/login');
        return;
      }
      const meData = await meRes.json();
      const currentUser = meData.user || meData;
      if (currentUser?.id) {
        setUser(currentUser);
        localStorage.setItem('elvooriq_user', JSON.stringify(currentUser));
        setProfileForm({
          fullName: currentUser.fullName || '',
          country: currentUser.country || '',
          platform: currentUser.platform || '',
          niche: currentUser.niche || '',
          socialUrl: currentUser.socialUrl || '',
          whatsapp: currentUser.whatsapp || '',
          bio: currentUser.bio || ''
        });

        const [docsRes, offerRes, sessRes, creationsRes, tiersRes] = await Promise.all([
          fetch(`${API_URL}/api/candidate/${currentUser.id}/documents`, { headers }),
          fetch(`${API_URL}/api/candidate/${currentUser.id}/offer`, { headers }),
          fetch(`${API_URL}/api/auth/sessions`, { headers }),
          fetch(`${API_URL}/api/creations?limit=12`, { headers }),
          fetch(`${API_URL}/api/creations/creators/${currentUser.id}/tiers`, { headers })
        ]);

        if (docsRes.ok) {
          const d = await docsRes.json();
          setDocuments(d.documents || []);
          setVerifiedCount(d.verifiedCount || 0);
        }
        if (offerRes.ok) {
          const o = await offerRes.json();
          setOffer(o.offer || null);
        }
        if (sessRes.ok) {
          const s = await sessRes.json();
          setSessions(s.sessions || []);
        }
        if (creationsRes.ok) {
          const c = await creationsRes.json();
          setCreations(c.creations || []);
        }
        if (tiersRes.ok) {
          const t = await tiersRes.json();
          setTiers(t.tiers || []);
        }
      }
    } catch {
      setFeedback({ type: 'error', text: 'Unable to sync workspace data.' });
    } finally {
      setLoading(false);
    }
  }, [navigate, token]);

  useEffect(() => {
    fetchPortalData();
  }, [fetchPortalData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profileForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUser((prev) => ({ ...prev, ...data.user }));
        setFeedback({ type: 'success', text: 'Profile & Media Kit details saved.' });
      } else {
        setFeedback({ type: 'error', text: data.message || 'Could not update profile.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishCreation = async (e) => {
    e.preventDefault();
    if (!newCreation.title.trim()) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch(`${API_URL}/api/creations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newCreation)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewCreation({ title: '', category: 'CREATOR_ECONOMY', contentType: 'ARTICLE', summary: '', content: '' });
        setFeedback({ type: 'success', text: 'Creation published to your ELVOORIQ feed.' });
        await fetchPortalData();
      } else {
        setFeedback({ type: 'error', text: data.message || 'Failed to publish creation.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while publishing.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLikeCreation = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/creations/${id}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchPortalData();
      }
    } catch {
      // ignore transient error
    }
  };

  const handleCreateTier = async (e) => {
    e.preventDefault();
    if (!newTier.name.trim()) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await fetch(`${API_URL}/api/creations/tiers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tierName: newTier.name,
          price: Number(newTier.monthlyPrice),
          description: newTier.description
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewTier({ name: '', monthlyPrice: '499', description: '' });
        setFeedback({ type: 'success', text: 'Membership tier created.' });
        await fetchPortalData();
      } else {
        setFeedback({ type: 'error', text: data.message || 'Failed to create tier.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error creating membership tier.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDocument = async (documentType, file) => {
    if (!file || !user?.id) return;
    setUploadingType(documentType);
    setFeedback({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);
      const res = await fetch(`${API_URL}/api/candidate/${user.id}/upload-document`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', text: data.message || 'Document uploaded.' });
        await fetchPortalData();
      } else {
        setFeedback({ type: 'error', text: data.message || 'Upload failed.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error during upload.' });
    } finally {
      setUploadingType('');
    }
  };

  const handleLogout = async () => {
    try {
      const sessionId = localStorage.getItem('elvooriq_session_id');
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ sessionId, reason: 'USER_LOGOUT' })
      });
    } catch {
      // continue cleanup
    }
    localStorage.removeItem('elvooriq_token');
    localStorage.removeItem('token');
    localStorage.removeItem('elvooriq_user');
    localStorage.removeItem('elvooriq_session_id');
    navigate('/login');
  };

  const profileFieldsCompleted = [
    user?.fullName,
    user?.country,
    user?.platform,
    user?.niche,
    user?.bio
  ].filter(Boolean).length;
  const readinessPct = Math.round(((profileFieldsCompleted / 5) * 50) + ((verifiedCount / 6) * 50));

  if (loading) {
    return (
      <div className="creator-portal-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading your ELVOORIQ Creator Studio...</p>
      </div>
    );
  }

  return (
    <div className="creator-portal-shell">
      <header className="cp-topbar">
        <Link to="/" className="cp-brand">
          <img src={logoImg} alt="ELVOORIQ" />
          <span>Creator Studio</span>
        </Link>
        <div className="cp-topbar-actions">
          <span className="cp-status-pill">
            <CheckCircle2 size={14} /> {user?.status || 'ACTIVE'}
          </span>
          <button type="button" onClick={toggleTheme} className="cp-btn-secondary" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button type="button" onClick={handleLogout} className="cp-btn-secondary">
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      <div className="cp-workspace-layout">
        {/* Left SaaS Sidebar */}
        <aside className="cp-sidebar" aria-label="Creator portal navigation">
          <div className="cp-nav-group-label">WORKSPACE</div>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={16} /> Overview
          </button>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'studio' ? 'active' : ''}`}
            onClick={() => setActiveTab('studio')}
          >
            <Sparkles size={16} /> Creator Studio &amp; Feed
          </button>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'memberships' ? 'active' : ''}`}
            onClick={() => setActiveTab('memberships')}
          >
            <Layers size={16} /> Membership Tiers
          </button>

          <div className="cp-nav-group-label">ACCOUNT &amp; TRUST</div>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={16} /> Profile &amp; Media Kit
          </button>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <ShieldCheck size={16} /> Verification ({verifiedCount}/6)
          </button>
          <button
            type="button"
            className={`cp-nav-item ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('sessions')}
          >
            <Monitor size={16} /> Agreements &amp; Sessions
          </button>
        </aside>

        {/* Main Content */}
        <main className="cp-main">
          <div className="cp-header">
            <div>
              <p className="cp-eyebrow">ELVOORIQ CREATOR WORKSPACE · 2026</p>
              <h1 className="cp-title">Welcome, {user?.fullName || 'Creator'}</h1>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" className="cp-btn-primary" onClick={() => setActiveTab('studio')}>
                <Plus size={16} /> Publish Post
              </button>
              <Link to="/company/contact" className="cp-btn-secondary">
                Brand Inquiry <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          {feedback.text && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '20px',
                fontSize: '0.88rem',
                background: feedback.type === 'success' ? 'var(--color-growth-bg)' : 'rgba(230, 107, 78, 0.14)',
                color: feedback.type === 'success' ? 'var(--color-success)' : 'var(--color-persimmon)',
                border: '1px solid var(--color-border)'
              }}
            >
              {feedback.text}
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="cp-grid-4">
                <div className="cp-card">
                  <div className="cp-card-label">PROFILE READINESS</div>
                  <div className="cp-card-value">{readinessPct}%</div>
                  <div className="cp-progress-track">
                    <div className="cp-progress-fill" style={{ width: `${readinessPct}%` }} />
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0 }}>
                    Complete profile &amp; verification
                  </p>
                </div>

                <div className="cp-card">
                  <div className="cp-card-label">PUBLISHED CREATIONS</div>
                  <div className="cp-card-value">{creations.length}</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                    Live posts in Creator Studio
                  </p>
                </div>

                <div className="cp-card">
                  <div className="cp-card-label">MEMBERSHIP TIERS</div>
                  <div className="cp-card-value">{tiers.length}</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                    Active supporter tiers
                  </p>
                </div>

                <div className="cp-card">
                  <div className="cp-card-label">VERIFICATION</div>
                  <div className="cp-card-value">{verifiedCount} / 6</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                    {offer ? `Offer: ${offer.status}` : '100% IP owned by creator'}
                  </p>
                </div>
              </div>

              <div className="cp-grid-2">
                <div className="cp-card">
                  <div className="cp-card-label">NEXT RECOMMENDED ACTIONS</div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '12px' }}>
                    Launch Your Creator Presence
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button type="button" className="cp-btn-secondary" style={{ justifyContent: 'space-between' }} onClick={() => setActiveTab('profile')}>
                      <span>1. Complete your Country, Niche &amp; Media Kit Bio</span>
                      <span>Edit →</span>
                    </button>
                    <button type="button" className="cp-btn-secondary" style={{ justifyContent: 'space-between' }} onClick={() => setActiveTab('studio')}>
                      <span>2. Publish your first post to the Creator Feed</span>
                      <span>Create →</span>
                    </button>
                    <button type="button" className="cp-btn-secondary" style={{ justifyContent: 'space-between' }} onClick={() => setActiveTab('memberships')}>
                      <span>3. Configure a supporter Membership Tier</span>
                      <span>Setup →</span>
                    </button>
                    <button type="button" className="cp-btn-secondary" style={{ justifyContent: 'space-between' }} onClick={() => setActiveTab('documents')}>
                      <span>4. Upload verification documents ({documents.length}/6 uploaded)</span>
                      <span>Verify →</span>
                    </button>
                  </div>
                </div>

                <div className="cp-card">
                  <div className="cp-card-label">LIVE MEDIA KIT SNAPSHOT</div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '6px' }}>
                    {user?.fullName} <span style={{ color: 'var(--color-persimmon)', fontSize: '0.9rem' }}>@{user?.handle}</span>
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
                    {user?.platform || 'Platform pending'} · {user?.niche || 'Creator'} · {user?.country || 'Location not set'}
                  </p>
                  <p style={{ fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--color-text-main)' }}>
                    {user?.bio || 'Add a short creator bio in Profile & Media Kit so brand partners understand your audience and content style.'}
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'studio' && (
            <div className="cp-grid-2">
              <div className="cp-card">
                <div className="cp-card-label">PUBLISH TO FEED</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '16px' }}>
                  Create a New Post
                </h2>
                <form onSubmit={handlePublishCreation} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="cp-field">
                    <label>TITLE *</label>
                    <input
                      type="text"
                      placeholder="e.g. Behind the Scenes: My 2026 Studio Setup"
                      value={newCreation.title}
                      onChange={(e) => setNewCreation({ ...newCreation, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="cp-form-grid">
                    <div className="cp-field">
                      <label>CATEGORY</label>
                      <select value={newCreation.category} onChange={(e) => setNewCreation({ ...newCreation, category: e.target.value })}>
                        <option value="CREATOR_ECONOMY">Creator Economy</option>
                        <option value="LIVE_STREAMING">Live Streaming</option>
                        <option value="BRAND_PARTNERSHIPS">Brand Partnerships</option>
                        <option value="GENERAL">General</option>
                      </select>
                    </div>
                    <div className="cp-field">
                      <label>FORMAT</label>
                      <select value={newCreation.contentType} onChange={(e) => setNewCreation({ ...newCreation, contentType: e.target.value })}>
                        <option value="ARTICLE">Article / Update</option>
                        <option value="VIDEO">Video Showcase</option>
                        <option value="AUDIO">Audio / Podcast</option>
                      </select>
                    </div>
                  </div>
                  <div className="cp-field">
                    <label>SUMMARY</label>
                    <input
                      type="text"
                      placeholder="Short one-line summary for readers"
                      value={newCreation.summary}
                      onChange={(e) => setNewCreation({ ...newCreation, summary: e.target.value })}
                    />
                  </div>
                  <div className="cp-field">
                    <label>CONTENT</label>
                    <textarea
                      rows="4"
                      placeholder="Share your update, guide, or campaign showcase..."
                      value={newCreation.content}
                      onChange={(e) => setNewCreation({ ...newCreation, content: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="cp-btn-primary" disabled={saving}>
                    {saving ? 'Publishing...' : 'Publish Creation'}
                  </button>
                </form>
              </div>

              <div className="cp-card">
                <div className="cp-card-label">COMMUNITY FEED ({creations.length})</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '16px' }}>
                  Recent Published Creations
                </h2>
                {creations.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    No creations published yet. Publish your first post on the left to start building your feed!
                  </p>
                ) : (
                  <div className="cp-feed-list">
                    {creations.map((c) => (
                      <div key={c.id} className="cp-feed-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-persimmon)' }}>
                            {c.category} · {c.contentType}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            @{c.creator?.handle || 'creator'}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 6px' }}>{c.title}</h3>
                        {c.summary && <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', margin: '0 0 10px' }}>{c.summary}</p>}
                        <button type="button" className="cp-btn-secondary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => handleLikeCreation(c.id)}>
                          <Heart size={13} /> {c._count?.likes || 0} Likes
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'memberships' && (
            <div className="cp-grid-2">
              <div className="cp-card">
                <div className="cp-card-label">MONETIZATION</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '16px' }}>
                  Create Membership Tier
                </h2>
                <form onSubmit={handleCreateTier} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="cp-field">
                    <label>TIER NAME *</label>
                    <input
                      type="text"
                      placeholder="e.g. Studio Insider"
                      value={newTier.name}
                      onChange={(e) => setNewTier({ ...newTier, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="cp-field">
                    <label>MONTHLY PRICE (INR)</label>
                    <input
                      type="number"
                      min="49"
                      value={newTier.monthlyPrice}
                      onChange={(e) => setNewTier({ ...newTier, monthlyPrice: e.target.value })}
                    />
                  </div>
                  <div className="cp-field">
                    <label>BENEFITS DESCRIPTION</label>
                    <textarea
                      rows="3"
                      placeholder="Describe supporter perks (e.g., behind-the-scenes posts, Q&A access)..."
                      value={newTier.description}
                      onChange={(e) => setNewTier({ ...newTier, description: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="cp-btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Create Tier'}
                  </button>
                </form>
              </div>

              <div className="cp-card">
                <div className="cp-card-label">ACTIVE TIERS ({tiers.length})</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '16px' }}>
                  Your Supporter Tiers
                </h2>
                {tiers.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    No membership tiers created yet. Add one on the left to offer direct community memberships.
                  </p>
                ) : (
                  <div className="cp-feed-list">
                    {tiers.map((t) => (
                      <div key={t.id} className="cp-feed-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{t.tierName || t.name}</strong>
                          <span style={{ color: 'var(--color-persimmon)', fontWeight: 700 }}>
                            ₹{t.price || t.monthlyPrice}/mo
                          </span>
                        </div>
                        {t.description && (
                          <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginTop: '6px', marginBottom: 0 }}>
                            {t.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="cp-card">
              <div className="cp-card-label">EDITABLE PROFILE &amp; MEDIA KIT</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: '18px' }}>
                Update Your Creator Details
              </h2>
              <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="cp-form-grid">
                  <div className="cp-field">
                    <label>FULL NAME</label>
                    <input type="text" value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} required />
                  </div>
                  <div className="cp-field">
                    <label>COUNTRY</label>
                    <input type="text" placeholder="e.g. India" value={profileForm.country} onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} />
                  </div>
                  <div className="cp-field">
                    <label>PRIMARY PLATFORM</label>
                    <select value={profileForm.platform} onChange={(e) => setProfileForm({ ...profileForm, platform: e.target.value })}>
                      <option value="">Select Platform</option>
                      <option value="youtube">YouTube</option>
                      <option value="instagram">Instagram</option>
                      <option value="twitch">Twitch</option>
                      <option value="tiktok">TikTok</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="cp-field">
                    <label>CATEGORY / NICHE</label>
                    <input type="text" placeholder="e.g. Tech, Lifestyle, Gaming" value={profileForm.niche} onChange={(e) => setProfileForm({ ...profileForm, niche: e.target.value })} />
                  </div>
                  <div className="cp-field">
                    <label>CHANNEL / SOCIAL URL</label>
                    <input type="url" placeholder="https://youtube.com/@yourchannel" value={profileForm.socialUrl} onChange={(e) => setProfileForm({ ...profileForm, socialUrl: e.target.value })} />
                  </div>
                  <div className="cp-field">
                    <label>WHATSAPP / CONTACT</label>
                    <input type="tel" placeholder="+91 ..." value={profileForm.whatsapp} onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })} />
                  </div>
                </div>
                <div className="cp-field">
                  <label>CREATOR BIO (MEDIA KIT)</label>
                  <textarea rows="4" placeholder="Describe your content format, audience, and collaboration interests..." value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
                </div>
                <div>
                  <button type="submit" className="cp-btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Profile & Media Kit'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="cp-grid-2">
              {DOC_CATEGORIES.map((cat) => {
                const existing = documents.find((d) => d.documentType === cat.type);
                const isVerified = existing?.status === 'VERIFIED';
                return (
                  <div key={cat.type} className="cp-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '0.94rem' }}>{cat.label}</strong>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: isVerified ? 'var(--color-growth-bg)' : 'var(--color-bg-darker)',
                          color: isVerified ? 'var(--color-success)' : 'var(--color-text-muted)'
                        }}
                      >
                        {existing ? existing.status : 'NOT UPLOADED'}
                      </span>
                    </div>
                    {existing?.documentName && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FileText size={14} /> {existing.documentName}
                      </div>
                    )}
                    <label className="cp-btn-primary" style={{ width: 'fit-content' }}>
                      <Upload size={14} />
                      <span>{uploadingType === cat.type ? 'Uploading...' : existing ? 'Replace File' : 'Upload PDF / Image'}</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        style={{ display: 'none' }}
                        disabled={uploadingType === cat.type}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadDocument(cat.type, file);
                        }}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'sessions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="cp-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '10px' }}>
                  Offer &amp; Agreement Status
                </h2>
                {offer ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div><strong>Scope:</strong> {offer.jobTitle || 'Creator Representation'}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Status: {offer.status}</div>
                    </div>
                    <Link to={`/onboard/${user?.id}`} className="cp-btn-primary">
                      Open Agreement Portal
                    </Link>
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
                    No formal offer letter has been issued yet. Complete your profile and verification documents so our team can review your application.
                  </p>
                )}
              </div>

              <div className="cp-card">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '14px' }}>
                  Recent Login Sessions ({sessions.length})
                </h2>
                {sessions.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', margin: 0 }}>No session history recorded yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {sessions.slice(0, 6).map((s) => (
                      <div
                        key={s.sessionId}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          background: 'var(--color-bg-darker)',
                          border: '1px solid var(--color-border-subtle)',
                          fontSize: '0.84rem'
                        }}
                      >
                        <span>
                          <strong>{s.browser || 'Browser'}</strong> on {s.os || 'Device'} ({s.deviceType || 'DESKTOP'})
                        </span>
                        <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Clock size={13} /> {new Date(s.loginAt).toLocaleString()} · {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CreatorPortal;
