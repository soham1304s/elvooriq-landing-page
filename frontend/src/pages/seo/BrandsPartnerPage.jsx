import React from 'react';
import { Link } from 'react-router-dom';
import { Target, FileCheck2, BarChart3, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../seo/components/Breadcrumbs';
import { trackSeoEvent } from '../../seo/utils/analytics';
import '../PageStyles.css';

const BrandsPartnerPage = () => {
  const capabilities = [
    {
      icon: <Target size={24} />,
      title: 'Audience-First Creator Matching',
      desc: 'We evaluate creators by audience fit, content consistency, and regional relevance across India rather than vanity follower counts.'
    },
    {
      icon: <FileCheck2 size={24} />,
      title: 'Written Briefs & Clear Deliverables',
      desc: 'Every campaign defines exact deliverables, revision timelines, usage rights, and approval milestones in writing.'
    },
    {
      icon: <BarChart3 size={24} />,
      title: 'Verified Campaign Execution',
      desc: 'Track deliverable submissions, live session completion, and transparent contractual invoicing from one workflow.'
    },
    {
      icon: <ShieldCheck size={24} />,
      title: 'Compliant Creator Contracts',
      desc: 'Structured Indian tax/TDS invoicing and clear commercial terms protect both your brand and participating creators.'
    }
  ];

  const workflow = [
    'Share your campaign goals, target audience, and timeline through our Brand Inquiry form.',
    'Receive a curated shortlist of aligned creators and structured deliverable proposals.',
    'Approve written campaign briefs and creator service agreements.',
    'Review submitted content or sponsored ELVOORIQ LIVE sessions and receive transparent reporting.'
  ];

  return (
    <PageLayout>
      <div className="page-hero">
        <Breadcrumbs items={[{ label: 'For Brands' }]} />
        <div className="page-hero-badge">BRAND PARTNERSHIPS &amp; CAMPAIGNS</div>
        <h1 className="page-hero-title">
          Influencer Campaigns Built for <span className="title-accent">Real Alignment</span>
        </h1>
        <p className="page-hero-subtitle">
          Partner with Elvooriq to connect your brand with vetted digital creators across India through transparent briefs and structured execution.
        </p>
        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/company/contact?subject=Brand%20Partnership%20Inquiry"
            className="btn-cta"
            onClick={() => trackSeoEvent('brand_inquiry_start', { source: 'brands_hero' })}
          >
            Request a Brand Consultation <ArrowRight size={18} />
          </Link>
          <Link to="/services/brand-partnerships" className="btn-text" style={{ padding: '12px 20px' }}>
            View Partnership Services
          </Link>
        </div>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {capabilities.map((item, idx) => (
            <div key={idx} className="glass-card">
              <div className="card-icon">{item.icon}</div>
              <h2 className="card-title" style={{ fontSize: '1.15rem' }}>{item.title}</h2>
              <p className="card-desc">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ marginTop: 32 }}>
          <h2 className="card-title">How Brand Collaborations Work</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 12 }}>
            {workflow.map((step, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'var(--color-text-muted)' }}>
                <CheckCircle2 size={18} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cta-banner">
          <h2 className="cta-title">Plan Your Next Creator Campaign</h2>
          <p className="cta-desc">
            Tell us about your product, audience, and timeline. Our team will respond with a tailored collaboration brief.
          </p>
          <Link
            to="/company/contact?subject=Brand%20Partnership%20Inquiry"
            className="btn-cta"
            onClick={() => trackSeoEvent('brand_inquiry_start', { source: 'brands_footer' })}
          >
            Start a Brand Inquiry <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default BrandsPartnerPage;
