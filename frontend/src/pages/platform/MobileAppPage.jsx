import React from 'react';
import PageLayout from '../../components/PageLayout';
import { Smartphone, BellRing, Video, Shield, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import '../PageStyles.css';

const MobileAppPage = () => {
  const plannedFeatures = [
    { icon: <Smartphone size={28} />, title: "Mobile Creator Companion (Planned)", desc: "Planned companion experience for checking campaign briefs and onboarding status on the go." },
    { icon: <BellRing size={28} />, title: "Collaboration Alerts (In Development)", desc: "Notifications for new brand inquiries, deliverable deadlines, and onboarding updates." },
    { icon: <Video size={28} />, title: "Pre-Stream Checklists (Planned)", desc: "Quick mobile reference for audio, lighting, and encoder checks before going live." },
    { icon: <Shield size={28} />, title: "Web Portal Available Today", desc: "All creator onboarding and collaboration workflows are currently accessible through our responsive web portal." }
  ];

  return (
    <PageLayout>
      <div className="page-hero hero-mobile-app">
        <div className="page-hero-badge">IN DEVELOPMENT</div>
        <h1 className="page-hero-title">ELVOORIQ <span className="title-accent">Mobile Companion</span></h1>
        <p className="page-hero-subtitle">
          A dedicated mobile companion app is currently under development. Creators can access our responsive web portal today.
        </p>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {plannedFeatures.map((item, idx) => (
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
          <h2 className="cta-title">Use the ELVOORIQ Web Portal Today</h2>
          <p className="cta-desc">Apply for creator onboarding or submit a collaboration inquiry directly through your browser.</p>
          <Link to="/register" className="btn-cta">
            Go to Creator Application <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default MobileAppPage;
