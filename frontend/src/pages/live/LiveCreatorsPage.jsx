import React, { useEffect, useState } from 'react';
import { Users, CheckCircle2, Heart } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const LiveCreatorsPage = () => {
  const [creators, setCreators] = useState([]);
  const token = localStorage.getItem('elvooriq_token');

  useEffect(() => {
    fetch(`${API_URL}/api/live/creators`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCreators(d.creators || []);
      })
      .catch(() => {});
  }, []);

  const toggleFollow = async (creatorId) => {
    if (!token) return;
    await fetch(`${API_URL}/api/live/creators/${creatorId}/follow`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const res = await fetch(`${API_URL}/api/live/creators`);
    const d = await res.json();
    if (d.success) setCreators(d.creators || []);
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <Users size={14} /> CREATOR COMMUNITY
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            Elvooriq <span>Creators</span>
          </h1>
          <p className="el-section-sub">Active verified creator accounts registered on Elvooriq.</p>
        </div>
      </div>

      {creators.length === 0 ? (
        <div className="el-card" style={{ color: 'var(--color-text-muted)' }}>
          No active creator profiles listed yet.
        </div>
      ) : (
        <div className="el-card-grid">
          {creators.map((c) => (
            <div key={c.id} className="el-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: '#33283F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      color: '#E66B4E'
                    }}
                  >
                    {(c.fullName || 'C').slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong>{c.fullName}</strong>
                      {c.isVerified && <CheckCircle2 size={15} color="var(--color-success)" />}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{c.niche || c.platform || 'Creator'}</div>
                  </div>
                </div>
                <p style={{ margin: '0 0 14px', color: 'var(--color-text-muted)', fontSize: '0.86rem', lineHeight: 1.5 }}>
                  {c.bio || 'Independent creator on Elvooriq Live.'}
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--color-success)' }}>
                  {c._count?.followers || 0} followers • {c._count?.liveSessions || 0} streams
                </span>
                {token && (
                  <button className="el-btn-secondary" style={{ padding: '7px 12px', fontSize: '0.82rem' }} onClick={() => toggleFollow(c.id)}>
                    <Heart size={13} /> Follow
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </LiveLayout>
  );
};

export default LiveCreatorsPage;
