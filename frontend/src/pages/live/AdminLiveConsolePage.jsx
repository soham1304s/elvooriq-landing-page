import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, Radio, Flag, FileText, Award, CheckCircle2 } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const AdminLiveConsolePage = () => {
  const [overview, setOverview] = useState({
    flags: [],
    activeStreams: [],
    openReports: [],
    pendingRewards: [],
    contracts: [],
    invoices: [],
    auditLogs: [],
    creators: []
  });
  const [contractForm, setContractForm] = useState({
    creatorId: '',
    title: '',
    scopeOfWork: '',
    compensationAmount: ''
  });
  const [feedback, setFeedback] = useState('');
  const token = localStorage.getItem('elvooriq_token');

  const loadOverview = async () => {
    if (!token) return;
    const res = await fetch(`${API_URL}/api/live/admin/overview`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) setOverview(json);
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const toggleFlag = async (flag) => {
    const res = await fetch(`${API_URL}/api/live/admin/flags/${flag.key}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ enabled: !flag.enabled })
    });
    const json = await res.json();
    setFeedback(json.success ? `Updated ${flag.key}` : json.message);
    loadOverview();
  };

  const terminateStream = async (id) => {
    await fetch(`${API_URL}/api/live/admin/streams/${id}/terminate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason: 'admin_moderation' })
    });
    setFeedback('Stream terminated and logged.');
    loadOverview();
  };

  const resolveReport = async (id) => {
    await fetch(`${API_URL}/api/live/admin/reports/${id}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'RESOLVED', resolutionNotes: 'Reviewed by admin' })
    });
    setFeedback('Safety report resolved.');
    loadOverview();
  };

  const createContract = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/live/admin/contracts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(contractForm)
    });
    const json = await res.json();
    if (json.success) {
      setContractForm({ creatorId: '', title: '', scopeOfWork: '', compensationAmount: '' });
      setFeedback('Creator contract created.');
      loadOverview();
    }
  };

  const approveContract = async (id) => {
    await fetch(`${API_URL}/api/live/admin/contracts/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ tdsRate: 0.1 })
    });
    setFeedback('Contract approved and invoice generated.');
    loadOverview();
  };

  const recordPayment = async (invoiceId) => {
    const res = await fetch(`${API_URL}/api/live/admin/invoices/${invoiceId}/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paymentMethod: 'BANK_TRANSFER' })
    });
    const json = await res.json();
    setFeedback(json.success ? 'Approved payout recorded!' : json.message);
    loadOverview();
  };

  const approveReward = async (approvalId) => {
    await fetch(`${API_URL}/api/live/admin/rewards/${approvalId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'ISSUED' })
    });
    setFeedback('Non-cash reward approved and issued.');
    loadOverview();
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <ShieldCheck size={14} /> ADMIN LIVE OPERATIONS &amp; COMPLIANCE
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.1rem', marginBottom: 6 }}>
            Elvooriq Live <span>Control Panel</span>
          </h1>
          <p className="el-section-sub">Feature flags, stream moderation, safety reports, reward approvals, and creator contract payouts.</p>
        </div>
      </div>

      {feedback && (
        <div className="el-card" style={{ borderColor: '#E66B4E', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color="var(--color-success)" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Feature Flags */}
      <div className="el-section-head">
        <h2 className="el-section-title">Central Feature Flags &amp; Legal Compliance Lock</h2>
      </div>
      <div className="el-card-grid" style={{ marginBottom: 28 }}>
        {overview.flags.map((f) => (
          <div key={f.key} className="el-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: '0.88rem' }}>{f.key}</strong>
              {f.requiresLegalApproval && <Lock size={15} color="#E66B4E" />}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: '0 0 12px' }}>{f.description}</p>
            <button
              className={f.enabled ? 'el-btn-primary' : 'el-btn-secondary'}
              style={{ padding: '7px 12px', fontSize: '0.8rem' }}
              onClick={() => toggleFlag(f)}
            >
              {f.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        ))}
      </div>

      {/* Active Streams & Reports */}
      <div className="el-card-grid" style={{ marginBottom: 28 }}>
        <div className="el-card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radio size={17} color="#E66B4E" /> Active Streams ({overview.activeStreams.length})
          </h3>
          {overview.activeStreams.length === 0 ? (
            <p style={{ color: 'var(--color-success)', fontSize: '0.86rem' }}>No active streams right now.</p>
          ) : (
            overview.activeStreams.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{s.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{s.user?.fullName} • {s.status}</div>
                </div>
                <button className="el-btn-primary" style={{ padding: '6px 10px', fontSize: '0.76rem' }} onClick={() => terminateStream(s.id)}>
                  Terminate
                </button>
              </div>
            ))
          )}
        </div>

        <div className="el-card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Flag size={17} color="#E66B4E" /> Safety Reports ({overview.openReports.length})
          </h3>
          {overview.openReports.length === 0 ? (
            <p style={{ color: 'var(--color-success)', fontSize: '0.86rem' }}>No reports filed.</p>
          ) : (
            overview.openReports.slice(0, 6).map((r) => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{r.targetType}: {r.reason}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Status: {r.status}</div>
                </div>
                {r.status === 'OPEN' && (
                  <button className="el-btn-secondary" style={{ padding: '6px 10px', fontSize: '0.76rem' }} onClick={() => resolveReport(r.id)}>
                    Resolve
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <div className="el-card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={17} color="var(--color-success)" /> Non-Cash Reward Approvals ({overview.pendingRewards.length})
          </h3>
          {overview.pendingRewards.length === 0 ? (
            <p style={{ color: 'var(--color-success)', fontSize: '0.86rem' }}>No pending reward approvals.</p>
          ) : (
            overview.pendingRewards.slice(0, 6).map((rw) => (
              <div key={rw.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{rw.reward?.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{rw.status}</div>
                </div>
                {rw.status === 'PENDING' && (
                  <button className="el-btn-primary" style={{ padding: '6px 10px', fontSize: '0.76rem' }} onClick={() => approveReward(rw.id)}>
                    Issue
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Creator Contract */}
      <form className="el-card" onSubmit={createContract} style={{ marginBottom: 24 }}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color="#E66B4E" /> Issue Creator Service Contract
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: 10 }}>
          <select className="el-select" required value={contractForm.creatorId} onChange={(e) => setContractForm({ ...contractForm, creatorId: e.target.value })}>
            <option value="">Select Creator</option>
            {overview.creators.map((c) => (
              <option key={c.id} value={c.id}>{c.fullName} ({c.email})</option>
            ))}
          </select>
          <input className="el-input" placeholder="Contract Title" required value={contractForm.title} onChange={(e) => setContractForm({ ...contractForm, title: e.target.value })} />
          <input className="el-input" type="number" placeholder="Fee (INR)" required value={contractForm.compensationAmount} onChange={(e) => setContractForm({ ...contractForm, compensationAmount: e.target.value })} />
        </div>
        <input className="el-input" placeholder="Scope of Work & Deliverables" required value={contractForm.scopeOfWork} onChange={(e) => setContractForm({ ...contractForm, scopeOfWork: e.target.value })} style={{ marginBottom: 10 }} />
        <button type="submit" className="el-btn-primary">Issue Contract</button>
      </form>

      {/* Invoices & Payouts */}
      <div className="el-table-wrap">
        <table className="el-table">
          <thead>
            <tr>
              <th>Contract</th>
              <th>Creator</th>
              <th>Fee</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {overview.contracts.map((c) => (
              <tr key={c.id}>
                <td>{c.title}</td>
                <td>{c.creator?.fullName}</td>
                <td>{c.currency} {c.compensationAmount}</td>
                <td><span className="el-badge">{c.status}</span></td>
                <td>
                  {['CONTRACT_PENDING', 'IN_PROGRESS', 'DELIVERABLES_SUBMITTED'].includes(c.status) && (
                    <button className="el-btn-secondary" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => approveContract(c.id)}>
                      Approve &amp; Invoice
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {overview.invoices.filter((i) => i.status !== 'PAID').map((inv) => (
              <tr key={inv.id}>
                <td>Invoice {inv.invoiceNumber}</td>
                <td>{inv.creator?.fullName}</td>
                <td>Net {inv.currency} {inv.netPayable}</td>
                <td><span className="el-badge el-badge-persimmon">{inv.status}</span></td>
                <td>
                  <button className="el-btn-primary" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => recordPayment(inv.id)}>
                    Record Paid
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </LiveLayout>
  );
};

export default AdminLiveConsolePage;
