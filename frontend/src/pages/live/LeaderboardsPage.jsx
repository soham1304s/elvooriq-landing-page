import React, { useEffect, useState } from 'react';
import { BarChart3, Users } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const LeaderboardsPage = () => {
  const [entries, setEntries] = useState([]);
  const [teams, setTeams] = useState([]);
  const [period, setPeriod] = useState('all');
  const [gameSlug, setGameSlug] = useState('ALL');

  useEffect(() => {
    fetch(`${API_URL}/api/live/leaderboards?period=${period}&gameSlug=${gameSlug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setEntries(d.entries || []);
          setTeams(d.teams || []);
        }
      })
      .catch(() => {});
  }, [period, gameSlug]);

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <BarChart3 size={14} /> VERIFIED STANDINGS
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            Community <span>Leaderboards</span>
          </h1>
          <p className="el-section-sub">Real database rankings from server-validated Play Zone sessions.</p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <select className="el-select" value={period} onChange={(e) => setPeriod(e.target.value)} style={{ width: 'auto' }}>
            <option value="all">All Time</option>
            <option value="weekly">This Week</option>
            <option value="daily">Today</option>
          </select>
          <select className="el-select" value={gameSlug} onChange={(e) => setGameSlug(e.target.value)} style={{ width: 'auto' }}>
            <option value="ALL">All Games</option>
            <option value="quick-quiz">Quick Quiz</option>
            <option value="word-challenge">Word Challenge</option>
            <option value="creator-trivia">Creator Trivia</option>
            <option value="reaction-challenge">Reaction Challenge</option>
            <option value="team-challenge">Team Challenge</option>
          </select>
        </div>
      </div>

      {teams.length > 0 && (
        <div className="el-card-grid" style={{ marginBottom: 28 }}>
          {teams.map((t) => (
            <div key={t.teamName} className="el-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Users size={16} color="#E66B4E" />
                <strong>{t.teamName}</strong>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>{t.totalScore} pts</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-success)' }}>{t.sessions} verified sessions</div>
            </div>
          ))}
        </div>
      )}

      <div className="el-table-wrap">
        <table className="el-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Game</th>
              <th>Score</th>
              <th>Accuracy</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 28 }}>
                  No verified scores recorded for this filter yet. Play a free game in the Play Zone to set the first score!
                </td>
              </tr>
            ) : (
              entries.map((row, idx) => (
                <tr key={row.id}>
                  <td><strong>#{idx + 1}</strong></td>
                  <td>{row.user?.fullName || 'Member'}</td>
                  <td>{row.game?.title}</td>
                  <td><strong style={{ color: '#E66B4E' }}>{row.score}</strong></td>
                  <td>{row.accuracy}%</td>
                  <td>{(row.durationMs / 1000).toFixed(1)}s</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </LiveLayout>
  );
};

export default LeaderboardsPage;
