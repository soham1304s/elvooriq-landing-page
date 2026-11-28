import React, { useEffect, useState } from 'react';
import { Trophy, Calendar, ShieldCheck, Plus, CheckCircle2 } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const ChallengeArenaPage = () => {
  const [challenges, setChallenges] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryUrl, setEntryUrl] = useState('');
  const [entryNotes, setEntryNotes] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newChallenge, setNewChallenge] = useState({
    title: '',
    description: '',
    category: 'COMMUNITY',
    startDate: '',
    endDate: '',
    rules: '',
    evaluationCriteria: '',
    rewardType: 'DIGITAL_BADGE',
    rewardTitle: 'Official Digital Badge & Certificate'
  });

  const token = localStorage.getItem('elvooriq_token');
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('elvooriq_user') || 'null');
    } catch {
      return null;
    }
  })();

  const loadChallenges = async () => {
    const res = await fetch(`${API_URL}/api/live/challenges?category=${category}`);
    const json = await res.json();
    if (json.success) setChallenges(json.challenges || []);
  };

  useEffect(() => {
    loadChallenges();
  }, [category]);

  const joinChallenge = async (id) => {
    if (!token) {
      setFeedback('Please sign in to join a challenge.');
      return;
    }
    const res = await fetch(`${API_URL}/api/live/challenges/${id}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    setFeedback(json.success ? 'Successfully joined challenge for free!' : json.message);
    loadChallenges();
  };

  const submitEntry = async (e) => {
    e.preventDefault();
    if (!token || !selected) return;
    const res = await fetch(`${API_URL}/api/live/challenges/${selected.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ entryTitle, entryUrl, entryNotes })
    });
    const json = await res.json();
    if (json.success) {
      setFeedback('Submission recorded for evaluation!');
      setEntryTitle('');
      setEntryUrl('');
      setEntryNotes('');
      setSelected(null);
      loadChallenges();
    } else {
      setFeedback(json.message);
    }
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch(`${API_URL}/api/live/challenges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newChallenge)
    });
    const json = await res.json();
    if (json.success) {
      setShowCreate(false);
      setFeedback('Challenge published!');
      loadChallenges();
    } else {
      setFeedback(json.message);
    }
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <Trophy size={14} /> CHALLENGE ARENA &amp; COMMUNITY EVENTS
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            Community <span>Challenges</span>
          </h1>
          <p className="el-section-sub">
            Transparent rules, published evaluation criteria, and verified non-cash badges, certificates, and creator recognition.
          </p>
        </div>
        {user && (user.role === 'ADMIN' || user.role === 'CREATOR') && (
          <button className="el-btn-primary" onClick={() => setShowCreate(!showCreate)}>
            <Plus size={16} /> Host Challenge
          </button>
        )}
      </div>

      <div className="el-compliance-note" style={{ marginBottom: 20 }}>
        <ShieldCheck size={18} />
        <span>All challenges are 100% free to enter with transparent judging criteria and non-monetary recognition awards.</span>
      </div>

      {feedback && (
        <div className="el-card" style={{ borderColor: 'var(--color-success)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color="var(--color-success)" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="el-live-pill-row">
        {['ALL', 'CREATOR', 'COMMUNITY', 'QUIZ', 'CREATIVE', 'VIDEO', 'TEAM'].map((c) => (
          <button key={c} className={`el-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
            {c === 'ALL' ? 'All Categories' : c}
          </button>
        ))}
      </div>

      {showCreate && (
        <form className="el-card" onSubmit={handleCreateChallenge} style={{ marginBottom: 24 }}>
          <h3 style={{ marginTop: 0, fontFamily: 'Manrope, sans-serif' }}>Create Official Challenge</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 12 }}>
            <input className="el-input" placeholder="Challenge Title" required value={newChallenge.title} onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })} />
            <select className="el-select" value={newChallenge.category} onChange={(e) => setNewChallenge({ ...newChallenge, category: e.target.value })}>
              <option value="COMMUNITY">Community</option>
              <option value="CREATOR">Creator</option>
              <option value="QUIZ">Quiz</option>
              <option value="CREATIVE">Creative</option>
              <option value="TEAM">Team</option>
            </select>
            <input type="datetime-local" className="el-input" required value={newChallenge.startDate} onChange={(e) => setNewChallenge({ ...newChallenge, startDate: e.target.value })} />
            <input type="datetime-local" className="el-input" required value={newChallenge.endDate} onChange={(e) => setNewChallenge({ ...newChallenge, endDate: e.target.value })} />
          </div>
          <textarea className="el-textarea" rows={2} placeholder="Description" required value={newChallenge.description} onChange={(e) => setNewChallenge({ ...newChallenge, description: e.target.value })} style={{ marginBottom: 10 }} />
          <textarea className="el-textarea" rows={2} placeholder="Participation Rules" required value={newChallenge.rules} onChange={(e) => setNewChallenge({ ...newChallenge, rules: e.target.value })} style={{ marginBottom: 10 }} />
          <textarea className="el-textarea" rows={2} placeholder="Published Evaluation Criteria" required value={newChallenge.evaluationCriteria} onChange={(e) => setNewChallenge({ ...newChallenge, evaluationCriteria: e.target.value })} style={{ marginBottom: 12 }} />
          <button type="submit" className="el-btn-primary">Publish Challenge</button>
        </form>
      )}

      {selected && (
        <form className="el-card" onSubmit={submitEntry} style={{ marginBottom: 24, borderColor: '#E66B4E' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontFamily: 'Manrope, sans-serif' }}>Submit Entry: {selected.title}</h3>
            <button type="button" className="el-btn-ghost" onClick={() => setSelected(null)}>Close</button>
          </div>
          <input className="el-input" placeholder="Entry Title" required value={entryTitle} onChange={(e) => setEntryTitle(e.target.value)} style={{ marginBottom: 10 }} />
          <input className="el-input" placeholder="Submission Link (YouTube, Drive, or Stream Clip URL)" value={entryUrl} onChange={(e) => setEntryUrl(e.target.value)} style={{ marginBottom: 10 }} />
          <textarea className="el-textarea" rows={3} placeholder="Notes / Breakdown" value={entryNotes} onChange={(e) => setEntryNotes(e.target.value)} style={{ marginBottom: 12 }} />
          <button type="submit" className="el-btn-primary">Submit Challenge Entry</button>
        </form>
      )}

      <div className="el-card-grid">
        {challenges.map((ch) => (
          <div key={ch.id} className="el-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="el-badge el-badge-persimmon">{ch.category}</span>
                <span className="el-badge el-badge-sage">{ch.status}</span>
              </div>
              <h3 style={{ margin: '0 0 8px', fontFamily: 'Manrope, sans-serif' }}>{ch.title}</h3>
              <p style={{ margin: '0 0 12px', color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>{ch.description}</p>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', marginBottom: 6 }}>
                <strong>Criteria:</strong> {ch.evaluationCriteria}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                <strong>Reward:</strong> {ch.rewardTitle}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={13} /> Ends {new Date(ch.endDate).toLocaleDateString()} • {ch._count?.participants || 0} joined
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
              <button className="el-btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '9px 12px', fontSize: '0.84rem' }} onClick={() => joinChallenge(ch.id)}>
                Join Free
              </button>
              <button className="el-btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '9px 12px', fontSize: '0.84rem' }} onClick={() => setSelected(ch)}>
                Submit Entry
              </button>
            </div>
          </div>
        ))}
      </div>
    </LiveLayout>
  );
};

export default ChallengeArenaPage;
