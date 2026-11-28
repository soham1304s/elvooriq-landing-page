import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, ShieldCheck, Zap, Type, Brain, MousePointerClick, Users, CheckCircle2 } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const GAME_ICONS = {
  'quick-quiz': <Zap size={22} color="#E66B4E" />,
  'word-challenge': <Type size={22} color="var(--color-text-muted)" />,
  'creator-trivia': <Brain size={22} color="var(--color-success)" />,
  'reaction-challenge': <MousePointerClick size={22} color="#E66B4E" />,
  'team-challenge': <Users size={22} color="var(--color-success)" />
};

const PlayZonePage = () => {
  const [games, setGames] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [teamName, setTeamName] = useState('Team Persimmon');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Reaction Challenge state
  const [reactionPhase, setReactionPhase] = useState('idle'); // idle | waiting | go
  const [reactionStart, setReactionStart] = useState(0);
  const [reactionTimes, setReactionTimes] = useState([]);

  const token = localStorage.getItem('elvooriq_token');

  const fetchGames = async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_URL}/api/live/games`, { headers });
      const json = await res.json();
      if (json.success) setGames(json.games || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const startGame = async (slug) => {
    setError('');
    setResult(null);
    setAnswers({});
    setReactionTimes([]);
    setReactionPhase('idle');

    if (!token) {
      setError('Please sign in to play and record verified leaderboard scores.');
      return;
    }

    const res = await fetch(`${API_URL}/api/live/games/${slug}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ teamName })
    });
    const json = await res.json();
    if (!json.success) {
      setError(json.message || 'Unable to start game session.');
      return;
    }
    setActiveSession(json);
    if (slug === 'reaction-challenge') {
      triggerNextReactionRound([]);
    }
  };

  const triggerNextReactionRound = (currentTimes) => {
    if (currentTimes.length >= 5) return;
    setReactionPhase('waiting');
    const delay = 1000 + Math.floor(Math.random() * 1800);
    setTimeout(() => {
      setReactionStart(performance.now());
      setReactionPhase('go');
    }, delay);
  };

  const handleReactionClick = () => {
    if (reactionPhase !== 'go') return;
    const elapsed = Math.round(performance.now() - reactionStart);
    const updated = [...reactionTimes, elapsed];
    setReactionTimes(updated);
    setReactionPhase('idle');
    if (updated.length < 5) {
      triggerNextReactionRound(updated);
    } else {
      submitGame(updated);
    }
  };

  const submitGame = async (overrideReactionTimes = null) => {
    if (!activeSession) return;
    const slug = activeSession.game.slug;
    const res = await fetch(`${API_URL}/api/live/games/${slug}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        sessionId: activeSession.sessionId,
        serverToken: activeSession.serverToken,
        answers,
        reactionTimesMs: overrideReactionTimes || reactionTimes
      })
    });
    const json = await res.json();
    if (!json.success) {
      setError(json.message || 'Submission failed.');
      return;
    }
    setResult(json.result);
    setActiveSession(null);
    fetchGames();
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <Gamepad2 size={14} /> INTERACTIVE PLAY ZONE
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            Free-to-Play <span>Social Mini-Games</span>
          </h1>
          <p className="el-section-sub">
            Server-validated community games for entertainment and friendly rankings. Zero entry fees, zero wagering.
          </p>
        </div>
        <Link to="/live/leaderboards" className="el-btn-secondary">
          View Leaderboards
        </Link>
      </div>

      <div className="el-compliance-note" style={{ marginBottom: 24 }}>
        <ShieldCheck size={18} />
        <span>
          100% Free Entertainment: Scores are validated server-side with anti-cheat bounds and session expiry. Cash prizes and paid entries are disabled.
        </span>
      </div>

      {error && (
        <div className="el-card" style={{ borderColor: '#E66B4E', marginBottom: 20, color: '#E66B4E' }}>
          {error}
        </div>
      )}

      {result && (
        <div className="el-card" style={{ borderColor: 'var(--color-success)', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <CheckCircle2 size={22} color="var(--color-success)" />
            <h3 style={{ margin: 0, fontFamily: 'Manrope, sans-serif' }}>Server-Verified Result</h3>
          </div>
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
            Score: <strong style={{ color: 'var(--color-text-primary)' }}>{result.score}</strong> • Accuracy:{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>{result.accuracy}%</strong> • Duration:{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>{(result.durationMs / 1000).toFixed(1)}s</strong>
            {result.teamName ? ` • ${result.teamName}` : ''}
          </p>
        </div>
      )}

      {/* Active Game Runner */}
      {activeSession && (
        <div className="el-card" style={{ marginBottom: 28, borderColor: '#E66B4E' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontFamily: 'Manrope, sans-serif' }}>{activeSession.game.title}</h2>
            <button className="el-btn-ghost" onClick={() => setActiveSession(null)}>Cancel</button>
          </div>

          {(activeSession.game.slug === 'quick-quiz' ||
            activeSession.game.slug === 'creator-trivia' ||
            activeSession.game.slug === 'team-challenge') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {activeSession.payload.questions.map((q, idx) => (
                <div key={q.id} style={{ padding: 14, borderRadius: 12, background: 'var(--color-bg-darker)', border: '1px solid var(--color-border)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 10 }}>
                    {idx + 1}. {q.prompt}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={answers[q.id] === optIdx ? 'el-btn-primary' : 'el-btn-secondary'}
                        style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: '0.86rem' }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button className="el-btn-primary" onClick={() => submitGame()} style={{ alignSelf: 'flex-start' }}>
                Submit Verified Answers
              </button>
            </div>
          )}

          {activeSession.game.slug === 'word-challenge' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {activeSession.payload.words.map((w, idx) => (
                <div key={w.id} style={{ padding: 14, borderRadius: 12, background: 'var(--color-bg-darker)', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ letterSpacing: '0.14em', color: '#E66B4E' }}>
                      {idx + 1}. {w.scrambled}
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-success)' }}>{w.length} letters</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>Hint: {w.hint}</div>
                  <input
                    className="el-input"
                    placeholder="Type unscrambled word..."
                    value={answers[w.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [w.id]: e.target.value }))}
                  />
                </div>
              ))}
              <button className="el-btn-primary" onClick={() => submitGame()} style={{ alignSelf: 'flex-start' }}>
                Verify Words
              </button>
            </div>
          )}

          {activeSession.game.slug === 'reaction-challenge' && (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: 16 }}>
                Round {Math.min(reactionTimes.length + 1, 5)} of 5 — Wait for the pad to turn Persimmon, then click!
              </p>
              <button
                onClick={handleReactionClick}
                style={{
                  width: '100%',
                  maxWidth: 420,
                  height: 150,
                  borderRadius: 16,
                  border: '2px solid var(--color-border)',
                  background: reactionPhase === 'go' ? '#E66B4E' : '#221D2B',
                  color: '#FFFFFF',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {reactionPhase === 'go' ? 'CLICK NOW!' : 'Wait for Persimmon...'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Game Cards Grid */}
      <div className="el-card-grid">
        {games.map((g) => (
          <div key={g.id} className="el-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                {GAME_ICONS[g.slug] || <Gamepad2 size={22} color="#E66B4E" />}
                <span className="el-badge el-badge-sage">FREE TO PLAY</span>
              </div>
              <h3 style={{ margin: '0 0 8px', fontFamily: 'Manrope, sans-serif' }}>{g.title}</h3>
              <p style={{ margin: '0 0 12px', color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>{g.description}</p>
              <p style={{ margin: '0 0 14px', color: 'var(--color-success)', fontSize: '0.8rem' }}>{g.rules}</p>

              {g.slug === 'team-challenge' && (
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: 4 }}>Choose Team</label>
                  <select className="el-select" value={teamName} onChange={(e) => setTeamName(e.target.value)}>
                    <option value="Team Persimmon">Team Persimmon</option>
                    <option value="Team Lavender">Team Lavender</option>
                    <option value="Team Sage">Team Sage</option>
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                Best: <strong>{g.personalBest || 0}</strong> pts
              </div>
              <button className="el-btn-primary" onClick={() => startGame(g.slug)} style={{ padding: '9px 16px', fontSize: '0.86rem' }}>
                Play Free
              </button>
            </div>
          </div>
        ))}
      </div>
    </LiveLayout>
  );
};

export default PlayZonePage;
