import React from 'react';
import { Users, Radio, BookOpen, Handshake, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fadeInUp, staggerContainer } from '../utils/animations';
import './PillarsSection.css';

const pillars = [
  {
    id: '01',
    title: 'Creator Management',
    desc: '1:1 onboarding, profile structuring, and transparent representation terms where you keep 100% IP.',
    tags: ['Onboarding', '100% IP'],
    accent: 'var(--color-persimmon)',
    to: '/services/creator-management',
    icon: <Users size={20} />
  },
  {
    id: '02',
    title: 'Live Workflow Support',
    desc: 'Practical audio, lighting, and pre-stream checklists designed for consistent, reliable broadcasts.',
    tags: ['Audio & OBS', 'Checklists'],
    accent: 'var(--color-plum)',
    to: '/services/technical-support',
    icon: <Radio size={20} />
  },
  {
    id: '03',
    title: 'Creator Resources',
    desc: 'Editorial guides on media kits, contract clarity, and sustainable long-term audience workflows.',
    tags: ['Media Kits', 'Guides'],
    accent: 'var(--color-success)',
    to: '/company/blog',
    icon: <BookOpen size={20} />
  },
  {
    id: '04',
    title: 'Brand Collaborations',
    desc: 'Connecting creators and brands around shared audiences, clear deliverables, and upfront terms.',
    tags: ['Briefs', 'Alignment'],
    accent: 'var(--color-persimmon)',
    to: '/services/brand-partnerships',
    icon: <Handshake size={20} />
  }
];

const PillarsSection = () => {
  return (
    <section className="pillars-section" id="services">
      <div className="pillars-container container">

        {/* Header */}
        <motion.div
          className="pillars-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          <motion.div variants={fadeInUp} className="pillars-header-left">
            <div className="section-header">
              <span className="section-line"></span>
              <span className="section-subtitle">OUR FOCUS AREAS</span>
            </div>
            <h2 className="pillars-title">
              Four Pillars of<br />
              <span className="title-highlight">Creator Support</span>
            </h2>
          </motion.div>
          <motion.div variants={fadeInUp} className="pillars-header-right">
            <p className="pillars-description">
              Each pillar reflects a practical area where Elvooriq supports creators and brand collaborations.
            </p>
          </motion.div>
        </motion.div>

        {/* Theme-Aware, Balanced Editorial Cards */}
        <motion.div
          className="pillars-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {pillars.map((pillar) => (
            <motion.div
              variants={fadeInUp}
              key={pillar.id}
              style={{
                background: 'var(--color-bg-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '18px',
                padding: '26px',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)',
                transition: 'transform 0.22s ease, border-color 0.22s ease'
              }}
            >
              {/* Crisp Top Accent Strip */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: pillar.accent
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    color: 'var(--color-persimmon)',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    letterSpacing: '0.14em'
                  }}
                >
                  {pillar.id}
                </span>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--color-bg-darker)',
                    border: '1px solid var(--color-border-subtle)',
                    color: 'var(--color-persimmon)'
                  }}
                >
                  {pillar.icon}
                </div>
              </div>

              <div>
                <h3
                  style={{
                    color: 'var(--color-text-main)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    marginBottom: '8px',
                    lineHeight: 1.25
                  }}
                >
                  {pillar.title}
                </h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: 1.55, margin: 0 }}>
                  {pillar.desc}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '6px' }}>
                {pillar.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: 'var(--color-bg-darker)',
                      border: '1px solid var(--color-border-subtle)',
                      color: 'var(--color-text-muted)'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <Link
                to={pillar.to}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--color-persimmon)',
                  textDecoration: 'none',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--color-border-subtle)'
                }}
              >
                Explore <ArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default PillarsSection;
