import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, FileText, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import LiveLayout from './LiveLayout';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const CreatorEarningsPage = () => {
  const [data, setData] = useState({
    summary: { totalContracts: 0, approvedCompensation: 0, paidTotal: 0, pendingInvoicesTotal: 0 },
    contracts: [],
    invoices: [],
    payments: []
  });
  const [deliverableContractId, setDeliverableContractId] = useState(null);
  const [delTitle, setDelTitle] = useState('');
  const [delUrl, setDelUrl] = useState('');
  const [delNotes, setDelNotes] = useState('');
  const [feedback, setFeedback] = useState('');

  const token = localStorage.getItem('elvooriq_token');

  const loadContracts = async () => {
    if (!token) return;
    const res = await fetch(`${API_URL}/api/live/contracts/my`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) setData(json);
  };

  useEffect(() => {
    loadContracts();
  }, []);

  const acceptContract = async (id) => {
    const res = await fetch(`${API_URL}/api/live/contracts/${id}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) {
      setFeedback('Contract accepted. You may now submit campaign deliverables.');
      loadContracts();
    }
  };

  const submitDeliverable = async (e) => {
    e.preventDefault();
    if (!deliverableContractId) return;
    const res = await fetch(`${API_URL}/api/live/contracts/${deliverableContractId}/deliverables`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: delTitle, proofUrl: delUrl, description: delNotes })
    });
    const json = await res.json();
    if (json.success) {
      setDeliverableContractId(null);
      setDelTitle('');
      setDelUrl('');
      setDelNotes('');
      setFeedback('Deliverable submitted for admin review.');
      loadContracts();
    }
  };

  const flagDispute = async (id) => {
    const reason = window.prompt('Describe the contract or payout dispute:');
    if (!reason) return;
    await fetch(`${API_URL}/api/live/contracts/${id}/dispute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason })
    });
    setFeedback('Dispute logged for review.');
    loadContracts();
  };

  return (
    <LiveLayout>
      <div className="el-section-head" style={{ marginTop: 0 }}>
        <div>
          <div className="el-live-eyebrow">
            <Wallet size={14} /> CONTRACTED CREATOR COMPENSATION
          </div>
          <h1 className="el-live-h1" style={{ fontSize: '2.1rem', marginBottom: 6 }}>
            Campaigns, Invoices &amp; <span>Payouts</span>
          </h1>
          <p className="el-section-sub">
            Contracted service compensation for approved brand livestreams and deliverables. Separate from Play Zone games.
          </p>
        </div>
        <Link to="/creator/studio" className="el-btn-secondary">Back to Studio</Link>
      </div>

      <div className="el-compliance-note" style={{ marginBottom: 20 }}>
        <ShieldCheck size={18} />
        <span>
          Compliance Notice: Compensation shown here reflects genuine written creator service contracts only—never game wagers, stakes, or game winnings.
        </span>
      </div>

      {feedback && (
        <div className="el-card" style={{ borderColor: 'var(--color-success)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color="var(--color-success)" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="el-card-grid" style={{ marginBottom: 28 }}>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>ACTIVE / TOTAL CONTRACTS</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>{data.summary.totalContracts}</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>APPROVED COMPENSATION</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>₹{data.summary.approvedCompensation}</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>PENDING INVOICES</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif', color: '#E66B4E' }}>₹{data.summary.pendingInvoicesTotal}</div>
        </div>
        <div className="el-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>PAID TO DATE</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'Manrope, sans-serif', color: 'var(--color-success)' }}>₹{data.summary.paidTotal}</div>
        </div>
      </div>

      {deliverableContractId && (
        <form className="el-card" onSubmit={submitDeliverable} style={{ marginBottom: 24, borderColor: '#E66B4E' }}>
          <h3 style={{ marginTop: 0, fontFamily: 'Manrope, sans-serif' }}>Submit Contract Deliverable</h3>
          <input className="el-input" placeholder="Deliverable Title" required value={delTitle} onChange={(e) => setDelTitle(e.target.value)} style={{ marginBottom: 10 }} />
          <input className="el-input" placeholder="Proof URL (Stream Replay or Deliverable Link)" value={delUrl} onChange={(e) => setDelUrl(e.target.value)} style={{ marginBottom: 10 }} />
          <textarea className="el-textarea" rows={2} placeholder="Notes for campaign reviewer..." value={delNotes} onChange={(e) => setDelNotes(e.target.value)} style={{ marginBottom: 12 }} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="el-btn-primary">Submit Deliverable</button>
            <button type="button" className="el-btn-ghost" onClick={() => setDeliverableContractId(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="el-section-head">
        <h2 className="el-section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={18} color="#E66B4E" /> Creator Contracts
        </h2>
      </div>

      <div className="el-table-wrap" style={{ marginBottom: 28 }}>
        <table className="el-table">
          <thead>
            <tr>
              <th>Campaign / Title</th>
              <th>Compensation</th>
              <th>Status</th>
              <th>Deliverables</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.contracts.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
                  No contracted campaigns assigned yet.
                </td>
              </tr>
            ) : (
              data.contracts.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{c.scopeOfWork}</div>
                  </td>
                  <td>{c.currency} {c.compensationAmount}</td>
                  <td><span className="el-badge">{c.status}</span></td>
                  <td>{c.deliverables?.length || 0}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    {c.status === 'CONTRACT_PENDING' && (
                      <button className="el-btn-primary" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => acceptContract(c.id)}>
                        Accept
                      </button>
                    )}
                    {c.status === 'IN_PROGRESS' && (
                      <button className="el-btn-secondary" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => setDeliverableContractId(c.id)}>
                        Submit Deliverable
                      </button>
                    )}
                    <button className="el-btn-ghost" style={{ padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => flagDispute(c.id)}>
                      <AlertTriangle size={13} /> Dispute
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="el-section-head">
        <h2 className="el-section-title">Invoices &amp; Tax Deductions</h2>
      </div>
      <div className="el-table-wrap">
        <table className="el-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Gross</th>
              <th>TDS</th>
              <th>Net Payable</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.invoices.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
                  No invoices issued yet.
                </td>
              </tr>
            ) : (
              data.invoices.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{inv.invoiceNumber}</strong></td>
                  <td>{inv.currency} {inv.amount}</td>
                  <td>{inv.currency} {inv.tdsAmount}</td>
                  <td><strong style={{ color: 'var(--color-success)' }}>{inv.currency} {inv.netPayable}</strong></td>
                  <td><span className="el-badge">{inv.status}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </LiveLayout>
  );
};

export default CreatorEarningsPage;
