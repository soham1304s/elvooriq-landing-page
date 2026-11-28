import React from 'react';
import PageLayout from '../../components/PageLayout';
import '../PageStyles.css';

const PrivacyPolicyPage = () => {
  return (
    <PageLayout>
      <div className="page-hero hero-privacy">
        <div className="page-hero-badge">LEGAL &amp; PRIVACY</div>
        <h1 className="page-hero-title">Privacy <span className="title-accent">Policy</span></h1>
        <p className="page-hero-subtitle">
          Last updated: November 2026. This policy explains how ELVOORIQ collects, uses, and protects personal information.
        </p>
      </div>

      <div className="container page-content-section" style={{ maxWidth: '900px' }}>
        <div className="glass-card" style={{ padding: '40px' }}>
          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>1. Who We Are</h2>
            <p className="card-desc">
              ELVOORIQ (launched in 2026) operates from 50-1, Vishwakarma Nagar, Sector 10A, Gurugram, Haryana 122001, India. For privacy questions, contact <a href="mailto:hr@elvooriq.com" style={{ color: '#D4AF37' }}>hr@elvooriq.com</a>.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>2. Information We Collect</h2>
            <p className="card-desc" style={{ marginBottom: '10px' }}>
              We collect only the information you voluntarily provide when submitting inquiries, applying as a creator, or signing into the portal:
            </p>
            <ul style={{ color: '#A8A29A', paddingLeft: '20px', lineHeight: '1.8' }}>
              <li>Contact and account details (full name, email address, phone/WhatsApp number, country, and role)</li>
              <li>Creator profile details (public channel links, content category, and media-kit information)</li>
              <li>Onboarding documents and agreement signatures submitted voluntarily during creator onboarding</li>
              <li>Basic session security metadata (IP address, browser/device type) used to protect accounts</li>
            </ul>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>3. How We Use Information</h2>
            <p className="card-desc">
              We use collected data strictly to respond to inquiries, review creator applications, coordinate brand collaborations, maintain account security, and fulfill written agreements. We do not sell personal data to third parties.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>4. Infrastructure &amp; Third-Party Services</h2>
            <p className="card-desc">
              Our platform uses managed cloud database, media storage, and communication providers (such as PostgreSQL hosting, Cloudinary, and email/SMS delivery services) solely to operate the service. If you connect optional third-party platform APIs (such as YouTube), their respective terms and privacy policies also apply.
            </p>
          </section>

          <section style={{ marginBottom: '28px' }}>
            <h2 className="card-title" style={{ fontSize: '1.35rem', color: '#D4AF37' }}>5. Retention, Cookies &amp; Your Rights</h2>
            <p className="card-desc">
              We retain account and inquiry records only as long as necessary to provide requested services or comply with legal obligations. Essential browser storage is used for authentication sessions and theme preferences. You may request access, correction, or deletion of your personal data at any time by emailing <a href="mailto:hr@elvooriq.com" style={{ color: '#D4AF37' }}>hr@elvooriq.com</a>.
            </p>
          </section>
        </div>
      </div>
    </PageLayout>
  );
};

export default PrivacyPolicyPage;
