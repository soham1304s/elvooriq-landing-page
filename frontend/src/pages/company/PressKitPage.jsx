import React from 'react';
import PageLayout from '../../components/PageLayout';
import { FileText, Image, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import '../PageStyles.css';

const PressKitPage = () => {
  const assets = [
    { icon: <Image size={28} />, title: "Official Brand Marks", desc: "ELVOORIQ wordmark and primary brand identity guidelines for editorial reference." },
    { icon: <FileText size={28} />, title: "Company Fact Sheet", desc: "Launched in 2026 in Gurugram, India — focused on creator management, onboarding, and brand collaboration coordination." },
    { icon: <Mail size={28} />, title: "Media Contact", desc: "For press or editorial questions, contact hr@elvooriq.com." }
  ];

  return (
    <PageLayout>
      <div className="page-hero hero-press-kit">
        <div className="page-hero-badge">PRESS &amp; MEDIA</div>
        <h1 className="page-hero-title">ELVOORIQ <span className="title-accent">Media</span> Information</h1>
        <p className="page-hero-subtitle">
          Accurate company background, brand guidelines, and direct media contact information for journalists and partners.
        </p>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {assets.map((item, idx) => (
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

        <div className="cta-banner">
          <h2 className="cta-title">Media &amp; Partnership Inquiries</h2>
          <p className="cta-desc">Reach out directly for official brand assets or editorial questions.</p>
          <Link to="/company/contact?subject=Media%20Inquiry" className="btn-cta">
            Contact ELVOORIQ <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default PressKitPage;
