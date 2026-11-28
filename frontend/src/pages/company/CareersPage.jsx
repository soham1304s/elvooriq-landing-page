import React from 'react';
import PageLayout from '../../components/PageLayout';
import { Briefcase, MessageSquare, Code, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import '../PageStyles.css';

const CareersPage = () => {
  const areas = [
    { title: "Creator Operations & Coordination", type: "Expression of Interest", desc: "Supporting creator onboarding, media-kit preparation, and brand brief alignment." },
    { title: "Brand Partnerships", type: "Expression of Interest", desc: "Coordinating inbound and outbound collaboration inquiries with clear deliverable scopes." },
    { title: "Full-Stack Web Engineering", type: "Expression of Interest", desc: "Maintaining and improving the Elvooriq web platform, onboarding workflows, and portal reliability." }
  ];

  return (
    <PageLayout>
      <div className="page-hero hero-careers">
        <div className="page-hero-badge">CAREERS AT ELVOORIQ</div>
        <h1 className="page-hero-title">Work With <span className="title-accent">Elvooriq</span></h1>
        <p className="page-hero-subtitle">
          Launched in 2026 in Gurugram, India, Elvooriq welcomes expressions of interest from creator operations specialists, partnership coordinators, and engineers.
        </p>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {areas.map((item, idx) => (
            <motion.div
              key={idx}
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="card-icon">
                {idx === 2 ? <Code size={28} /> : idx === 1 ? <MessageSquare size={28} /> : <Briefcase size={28} />}
              </div>
              <h3 className="card-title">{item.title}</h3>
              <p style={{ color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>
                {item.type}
              </p>
              <p className="card-desc">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="cta-banner">
          <h2 className="cta-title">Share Your Profile</h2>
          <p className="cta-desc">Send a brief introduction and your background to our team.</p>
          <Link to="/company/contact?subject=Career%20Inquiry" className="btn-cta">
            Send Inquiry <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default CareersPage;
