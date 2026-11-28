import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Users, Radio, ArrowRight, CheckCircle2 } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../seo/components/Breadcrumbs';
import { trackSeoEvent } from '../../seo/utils/analytics';
import '../PageStyles.css';

const CreatorApplyPage = () => {
  const pillars = [
    {
      icon: <ShieldCheck size={24} />,
      title: '100% Creator IP Ownership',
      desc: 'You retain full ownership of your channel, content, and likeness. Every agreement is reviewed clearly before you sign.'
    },
    {
      icon: <FileText size={24} />,
      title: 'Structured Brand Briefs',
      desc: 'Clear deliverables, usage rights, timelines, and written service contracts—no vague expectations or hidden deductions.'
    },
    {
      icon: <Radio size={24} />,
      title: 'ELVOORIQ LIVE Studio Access',
      desc: 'Approved creators can broadcast live, host community challenges, and engage audiences in our interactive Play Zone.'
    },
    {
      icon: <Users size={24} />,
      title: 'Practical Growth & Media Kits',
      desc: 'Guidance on structuring your media kit, pricing deliverables transparently, and building sustainable production habits.'
    }
  ];

  const steps = [
    'Submit your creator registration with your primary platform, niche, and public channel link.',
    'Our creator operations team reviews channel alignment and content consistency (acceptance is selective and never guaranteed).',
    'Complete onboarding verification and review transparent representation terms in your Creator Portal.',
    'Collaborate on aligned brand briefs and broadcast via ELVOORIQ LIVE Studio.'
  ];

  return (
    <PageLayout>
      <div className="page-hero">
        <Breadcrumbs items={[{ label: 'Creators', to: '/live/creators' }, { label: 'Apply for Representation' }]} />
        <div className="page-hero-badge">CREATOR ACQUISITION · INDIA &amp; GLOBAL</div>
        <h1 className="page-hero-title">
          Creator Representation Built on <span className="title-accent">Clarity</span>
        </h1>
        <p className="page-hero-subtitle">
          Elvooriq supports independent creators with structured onboarding, transparent brand agreements, and interactive live streaming tools.
        </p>
        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/register"
            className="btn-cta"
            onClick={() => trackSeoEvent('creator_application_start', { source: 'creators_apply_hero' })}
          >
            Submit Creator Application <ArrowRight size={18} />
          </Link>
          <Link to="/services/creator-management" className="btn-text" style={{ padding: '12px 20px' }}>
            Explore Management Services
          </Link>
        </div>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {pillars.map((item, idx) => (
            <div key={idx} className="glass-card">
              <div className="card-icon">{item.icon}</div>
              <h2 className="card-title" style={{ fontSize: '1.15rem' }}>{item.title}</h2>
              <p className="card-desc">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ marginTop: 32 }}>
          <h2 className="card-title">How Creator Onboarding Works</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 12 }}>
            {steps.map((step, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'var(--color-text-muted)' }}>
                <CheckCircle2 size={18} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cta-banner">
          <h2 className="cta-title">Ready to Apply?</h2>
          <p className="cta-desc">
            Create your creator account in under two minutes. Applications are reviewed individually by our operations team.
          </p>
          <Link
            to="/register"
            className="btn-cta"
            onClick={() => trackSeoEvent('creator_application_start', { source: 'creators_apply_footer' })}
          >
            Apply as a Creator <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default CreatorApplyPage;
