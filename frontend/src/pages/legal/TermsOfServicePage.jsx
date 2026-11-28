import React from 'react';
import PageLayout from '../../components/PageLayout';
import '../PageStyles.css';

const TermsOfServicePage = () => {
  return (
    <PageLayout>
      <div className="page-hero hero-terms">
        <div className="page-hero-badge">LEGAL TERMS</div>
        <h1 className="page-hero-title">Terms of <span className="title-accent">Service</span></h1>
        <p className="page-hero-subtitle">
          Last updated: November 2026. Please read these terms before using the ELVOORIQ website or creator portal.
        </p>
      </div>

      <div className="container page-content-section" style={{ maxWidth: '900px' }}>
        <div className="glass-card" style={{ padding: '40px' }}>
          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>1. Scope &amp; Acceptance</h2>
            <p className="card-desc">
              By accessing https://www.elvooriq.com/ or submitting an application or collaboration inquiry, you agree to these Terms of Service. Specific representation, campaign deliverables, and fee arrangements are governed by separate written agreements signed by the parties.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>2. Creator Intellectual Property</h2>
            <p className="card-desc">
              Creators retain 100% ownership of their original content, recordings, and personal likeness. ELVOORIQ receives only the limited permission needed to review profiles and pitch or coordinate collaborations approved by the creator.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>3. Acceptable Use</h2>
            <p className="card-desc">
              Users agree to provide accurate information, respect third-party intellectual property rights, and refrain from automated scraping, unauthorized access attempts, or deceptive engagement practices.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>4. Disclaimers &amp; Termination</h2>
            <p className="card-desc">
              Website materials are provided for informational purposes without guaranteed earnings or audience outcomes. Either party may terminate portal access or representation in accordance with their applicable written agreement.
            </p>
          </section>

          <section>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>5. Governing Law &amp; Contact</h2>
            <p className="card-desc">
              These terms are governed by the laws of India, with jurisdiction in Gurugram, Haryana. Questions may be directed to <a href="mailto:hr@elvooriq.com" style={{ color: '#D4AF37' }}>hr@elvooriq.com</a>.
            </p>
          </section>
        </div>
      </div>
    </PageLayout>
  );
};

export default TermsOfServicePage;
