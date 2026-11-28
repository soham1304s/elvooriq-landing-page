import React from 'react';
import PageLayout from '../../components/PageLayout';
import { ShoppingBag, Briefcase, Award, CheckCircle2, DollarSign, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import '../PageStyles.css';

const BrandMarketplacePage = () => {
  const marketplaceFeatures = [
    { icon: <Briefcase size={28} />, title: "Aligned Brand Briefs", desc: "Connect with sponsorship opportunities across lifestyle, tech, gaming, and beauty." },
    { icon: <Award size={28} />, title: "Structured Pitch Matching", desc: "Match your channel niche and audience profile directly to brand campaign requirements." },
    { icon: <DollarSign size={28} />, title: "Clear Payment Terms", desc: "Documented deliverable milestones and transparent payment schedules for every collaboration." },
    { icon: <CheckCircle2 size={28} />, title: "Digital Contract Signing", desc: "Standardized, creator-friendly campaign agreements and deliverables tracking." }
  ];

  return (
    <PageLayout>
      <div className="page-hero hero-brand-marketplace">
        <div className="page-hero-badge">PLATFORM CAPABILITY</div>
        <h1 className="page-hero-title">Brand <span className="title-accent">Collaboration</span> Hub</h1>
        <p className="page-hero-subtitle">
          Connect with aligned brands, review clear campaign briefs, and coordinate deliverables in one place.
        </p>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {marketplaceFeatures.map((item, idx) => (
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
          <h2 className="cta-title">Monetize Your Influence With Premium Brands</h2>
          <p className="cta-desc">Join ELVOORIQ’s brand marketplace and start pitching for paid sponsorships today.</p>
          <Link to="/login" className="btn-cta">
            Join Marketplace <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PageLayout>
  );
};

export default BrandMarketplacePage;
