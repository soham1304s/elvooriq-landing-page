import React from 'react';
import PageLayout from '../../components/PageLayout';
import { Compass, Layers, ShieldCheck, MessageSquare, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import '../PageStyles.css';

const AboutUsPage = () => {
  const pillars = [
    {
      icon: <Compass size={28} />,
      title: "Launched in 2026",
      desc: "Elvooriq is a newly launched creator management and digital creator services company founded in 2026 in Gurugram, India."
    },
    {
      icon: <Layers size={28} />,
      title: "Available Services",
      desc: "Creator onboarding, talent representation, brand collaboration coordination, and practical media-kit & live-setup guidance."
    },
    {
      icon: <ShieldCheck size={28} />,
      title: "Creator-First Terms",
      desc: "Creators retain 100% ownership of their content and likeness. Every partnership scope and fee is documented upfront."
    },
    {
      icon: <MessageSquare size={28} />,
      title: "In Development",
      desc: "We are actively building expanded creator dashboard analytics and mobile studio workflows for future rollout."
    }
  ];

  return (
    <PageLayout>
      <div className="page-hero hero-about">
        <div className="page-hero-badge">ABOUT ELVOORIQ · LAUNCHED 2026</div>
        <h1 className="page-hero-title">Connecting Creators, Communities <span className="title-accent">&amp; Brands</span></h1>
        <p className="page-hero-subtitle">
          Elvooriq is a creator-focused company launched in 2026, working towards building meaningful connections between creators, digital communities, and brands.
        </p>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {pillars.map((item, idx) => (
            <motion.div
              key={idx}
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="card-icon">{item.icon}</div>
              <h3 className="card-title">{item.title}</h3>
              <p className="card-desc">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: '32px', marginTop: '32px' }}>
          <h2 className="card-title" style={{ marginBottom: '12px' }}>Operating Details &amp; Contact</h2>
          <p className="card-desc" style={{ marginBottom: '10px' }}>
            <strong>Operating Location:</strong> 50-1, Vishwakarma Nagar, Sector 10A, Gurugram, Haryana 122001, India.
          </p>
          <p className="card-desc" style={{ marginBottom: '10px' }}>
            <strong>Email:</strong> <a href="mailto:hr@elvooriq.com" style={{ color: '#D4AF37' }}>hr@elvooriq.com</a> &nbsp;|&nbsp; <strong>Phone / WhatsApp:</strong> +91 7665761616
          </p>
          <p className="card-desc">
            We communicate transparently about our current stage as a 2026-launched business and focus on delivering reliable, hands-on support to every creator and brand we work with.
          </p>
        </div>

        <div className="cta-banner">
          <h2 className="cta-title">Start a Conversation With ELVOORIQ</h2>
          <p className="cta-desc">Whether you are a creator exploring representation or a brand planning a collaboration, reach out directly.</p>
          <Link to="/company/contact" className="btn-cta">
            Contact Our Team <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default AboutUsPage;
