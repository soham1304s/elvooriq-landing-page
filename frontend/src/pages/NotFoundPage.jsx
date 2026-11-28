import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import './PageStyles.css';

const NotFoundPage = () => {
  return (
    <PageLayout>
      <div className="container" style={{ padding: '120px 24px', textAlign: 'center', maxWidth: '640px' }}>
        <p style={{ color: 'var(--color-persimmon)', fontWeight: 700, letterSpacing: '0.12em', fontSize: '0.85rem', marginBottom: '12px' }}>
          404 · PAGE NOT FOUND
        </p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '16px' }}>
          We couldn&apos;t find that page.
        </h1>
        <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6, marginBottom: '32px' }}>
          The link may be outdated or the page may have moved. Return to the Elvooriq homepage or reach out to our team.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn-cta">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <Link to="/company/contact" className="btn-text" style={{ padding: '12px 20px', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
            Contact Us
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default NotFoundPage;
