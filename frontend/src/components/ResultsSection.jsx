import React, { useState } from 'react';
import { Compass, ShieldCheck, Layers, Radio, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import './ResultsSection.css';

const AUDIENCE_CONTENT = {
  creators: {
    eyebrow: 'FOR CREATORS',
    wide: {
      badge: '01 · ONBOARDING TIMELINE',
      title: 'From Application to Brand Alignment',
      desc: 'A clear, transparent 3-step onboarding path built for independent creators.',
      steps: [
        { num: '01', label: 'Apply', detail: 'Share your channels & content focus' },
        { num: '02', label: '1:1 Review', detail: 'Align on media kit & goals' },
        { num: '03', label: 'Collaborate', detail: 'Review briefs with clear scope' }
      ]
    },
    tall: {
      badge: '02 · CREATOR-FIRST TERMS',
      title: '100% Content & Likeness Ownership',
      desc: 'You keep full ownership of your work. Every collaboration agreement separates organic deliverables from paid usage windows.',
      bullets: [
        'Full IP & likeness retained by creator',
        'Written deliverables & fee terms upfront',
        'Zero hidden exclusivity traps'
      ]
    },
    compactA: {
      icon: <Layers size={20} />,
      title: 'Media Kit Structuring',
      desc: 'Present your audience demographics and content formats clearly for brand teams.'
    },
    compactB: {
      icon: <Radio size={20} />,
      title: 'Live Setup Guidance',
      desc: 'Practical audio, lighting, and pre-stream checklists for consistent broadcasts.'
    }
  },
  brands: {
    eyebrow: 'FOR BRANDS',
    wide: {
      badge: '01 · CAMPAIGN WORKFLOW',
      title: 'From Brief Intake to Wrap-Up',
      desc: 'Structured coordination between your brand team and aligned digital creators.',
      steps: [
        { num: '01', label: 'Submit Brief', detail: 'Define goals, format & timeline' },
        { num: '02', label: 'Audience Fit', detail: 'Match with relevant creators' },
        { num: '03', label: 'Delivery', detail: 'Scheduled drafts & wrap-up' }
      ]
    },
    tall: {
      badge: '02 · CAMPAIGN CLARITY',
      title: 'Documented Scope & Milestones',
      desc: 'Avoid fragmented DMs and unclear expectations with one organized brief-to-delivery workflow.',
      bullets: [
        'Clear deliverable & revision rounds',
        'Explicit usage & whitelisting windows',
        'Single point of coordination'
      ]
    },
    compactA: {
      icon: <Compass size={20} />,
      title: 'Category Alignment',
      desc: 'Match across beauty, fashion, tech, gaming, lifestyle, and digital products.'
    },
    compactB: {
      icon: <ShieldCheck size={20} />,
      title: 'Direct Communication',
      desc: 'Responsive coordination from initial inquiry through campaign completion.'
    }
  }
};

const ResultsSection = () => {
  const [audience, setAudience] = useState('creators');
  const active = AUDIENCE_CONTENT[audience];

  return (
    <section className="results-section" id="results">
      <div className="results-container container">
        {/* Header + Dual-Audience Toggle */}
        <motion.div
          className="results-header-container"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          <motion.div variants={fadeInUp} className="section-header-center">
            <span className="section-line-light"></span>
            <span className="section-subtitle-light">BUILT FOR CLARITY</span>
            <span className="section-line-light"></span>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="results-title">
            Designed Around<br />
            <span className="title-highlight-light">Real Collaboration</span>
          </motion.h2>

          {/* SaaS Dual-Audience Pill Switcher */}
          <div
            role="tablist"
            aria-label="Switch view between creators and brands"
            className="bento-audience-toggle"
          >
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'creators'}
              onClick={() => setAudience('creators')}
              className={`bento-toggle-btn ${audience === 'creators' ? 'active' : ''}`}
            >
              For Creators
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'brands'}
              onClick={() => setAudience('brands')}
              className={`bento-toggle-btn ${audience === 'brands' ? 'active' : ''}`}
            >
              For Brands
            </button>
          </div>
        </motion.div>

        {/* Asymmetric SaaS Bento Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={audience}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="saas-bento-grid"
          >
            {/* Wide Cell: 3-Step Timeline */}
            <div className="bento-card bento-wide">
              <span className="bento-eyebrow">{active.wide.badge}</span>
              <h3 className="bento-title">{active.wide.title}</h3>
              <p className="bento-desc">{active.wide.desc}</p>

              <div className="bento-timeline">
                {active.wide.steps.map((step) => (
                  <div key={step.num} className="bento-step">
                    <span className="bento-step-num">{step.num}</span>
                    <div className="bento-step-label">{step.label}</div>
                    <div className="bento-step-detail">{step.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tall Cell: Checklist & Terms */}
            <div className="bento-card bento-tall">
              <span className="bento-eyebrow">{active.tall.badge}</span>
              <h3 className="bento-title">{active.tall.title}</h3>
              <p className="bento-desc">{active.tall.desc}</p>

              <ul className="bento-checklist">
                {active.tall.bullets.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={16} className="bento-check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <a href="#contact" className="bento-link">
                Start a conversation <ArrowRight size={15} />
              </a>
            </div>

            {/* Compact Cell A */}
            <div className="bento-card bento-compact">
              <div className="bento-compact-icon">{active.compactA.icon}</div>
              <h4 className="bento-compact-title">{active.compactA.title}</h4>
              <p className="bento-desc">{active.compactA.desc}</p>
            </div>

            {/* Compact Cell B */}
            <div className="bento-card bento-compact">
              <div className="bento-compact-icon">{active.compactB.icon}</div>
              <h4 className="bento-compact-title">{active.compactB.title}</h4>
              <p className="bento-desc">{active.compactB.desc}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ResultsSection;
