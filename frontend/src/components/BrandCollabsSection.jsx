import React from 'react';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import lifestyleImg from '../assets/9.png';
import audioImg from '../assets/10.png';
import './BrandCollabsSection.css';

const collaborationCategories = [
  'Beauty & Skincare',
  'Fashion & Apparel',
  'Consumer Tech',
  'Digital Apps',
  'Lifestyle & Wellness',
  'Gaming & Streaming',
  'Education & Tools',
  'D2C Brands'
];

const collaborationFormats = [
  {
    id: 1,
    image: lifestyleImg,
    title: 'SPONSORED INTEGRATIONS',
    description: 'Structured short-form and long-form brand integrations aligned with creator audience fit.'
  },
  {
    id: 2,
    image: '/pillars/brands.png',
    title: 'CAMPAIGN COORDINATION',
    description: 'End-to-end brief alignment, deliverable tracking, and transparent approval workflows.'
  },
  {
    id: 3,
    image: audioImg,
    title: 'CREATOR PARTNERSHIPS',
    description: 'Longer-term brand collaborations designed around authentic storytelling and clear terms.'
  }
];

const BrandCollabsSection = () => {
  return (
    <section className="brand-collabs-section" id="brands">
      <div className="brand-collabs-container container">
        
        {/* Header */}
        <motion.div 
          className="brand-collabs-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div variants={fadeInUp} className="section-header-center">
            <span className="section-line"></span>
            <span className="section-subtitle">BRAND COLLABORATIONS</span>
            <span className="section-line"></span>
          </motion.div>
          
          <motion.h2 variants={fadeInUp} className="brand-collabs-title">
            Meaningful Brand Fit.<br/>
            <span className="title-highlight">Transparent Coordination.</span>
          </motion.h2>
          
          <motion.p variants={fadeInUp} className="brand-collabs-desc">
            We help creators and brands connect around shared audiences,<br/>
            clear deliverables, and respectful partnership terms.
          </motion.p>
        </motion.div>

        {/* Categories Marquee */}
        <div className="brands-marquee-wrapper">
          <div className="brands-marquee-track">
            <div className="brands-marquee-content">
              {collaborationCategories.map((cat, index) => (
                <span key={`brand-1-${index}`} className="brand-name">{cat}</span>
              ))}
            </div>
            <div className="brands-marquee-content" aria-hidden="true">
              {collaborationCategories.map((cat, index) => (
                <span key={`brand-2-${index}`} className="brand-name">{cat}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Collaboration Formats Grid */}
        <motion.div 
          className="campaign-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {collaborationFormats.map((campaign) => (
            <motion.div variants={fadeInUp} className="campaign-card" key={campaign.id}>
              
              <div className="campaign-image-wrapper">
                <img src={campaign.image} alt={campaign.title} className="campaign-image" loading="lazy" />
              </div>
              
              <div className="campaign-content">
                <h4 className="campaign-title">{campaign.title}</h4>
                <p className="campaign-desc">{campaign.description}</p>
              </div>
              
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default BrandCollabsSection;
