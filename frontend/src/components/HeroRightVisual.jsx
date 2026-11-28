import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Layers,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  FileText,
  Sparkles
} from 'lucide-react';
import './HeroRightVisual.css';

const TABS = [
  {
    id: 'onboarding',
    label: '01 · Onboarding',
    eyebrow: 'CREATOR WORKFLOW',
    title: 'Profile Review & Media Kit Prep',
    summary: 'Every creator application is reviewed individually to organize audience insights, content formats, and collaboration goals.',
    items: [
      { label: 'Application & Channel Review', status: '1:1 Review' },
      { label: 'Media Kit & Format Structuring', status: 'Guided' },
      { label: 'Collaboration Readiness', status: 'Active' }
    ],
    footerLeft: '2026 Onboarding',
    footerRight: 'Apply Now',
    footerHref: '/register'
  },
  {
    id: 'brief',
    label: '02 · Brand Brief',
    eyebrow: 'PARTNERSHIP COORDINATION',
    title: 'Structured Campaign Alignment',
    summary: 'Brands and creators work from a single documented brief with clear deliverables, timelines, and feedback rounds.',
    items: [
      { label: 'Deliverable Scope & Format', status: 'Defined' },
      { label: 'Audience & Category Fit', status: 'Aligned' },
      { label: 'Draft Review & Publishing', status: 'Scheduled' }
    ],
    footerLeft: 'Open for Brands',
    footerRight: 'Submit Brief',
    footerHref: '#contact'
  },
  {
    id: 'terms',
    label: '03 · Agreements',
    eyebrow: 'CREATOR-FIRST TERMS',
    title: 'Clear Rights & IP Ownership',
    summary: 'Creators retain 100% ownership of their original content and likeness, with usage windows agreed upfront.',
    items: [
      { label: 'Original Content & Likeness IP', status: '100% Creator' },
      { label: 'Paid Usage & Exclusivity Window', status: 'Explicit' },
      { label: 'Written Fee & Milestone Terms', status: 'Upfront' }
    ],
    footerLeft: 'Transparent Terms',
    footerRight: 'Read FAQ',
    footerHref: '#faq'
  }
];

const HeroRightVisual = () => {
  const [activeTabId, setActiveTabId] = useState('onboarding');
  const activeTab = TABS.find((t) => t.id === activeTabId) || TABS[0];

  return (
    <div className="hero-right-visual" style={{ position: 'relative', width: '100%' }}>
      {/* Subtle Architectural Hairline Grid Backdrop */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-16px',
          backgroundImage:
            'linear-gradient(to right, rgba(216, 205, 232, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(216, 205, 232, 0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(circle at center, black 45%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 45%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: 'var(--shadow-elevated)',
          overflow: 'hidden'
        }}
      >
        {/* Top Interactive SaaS Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Elvooriq workflow preview"
          style={{
            display: 'flex',
            gap: '6px',
            padding: '5px',
            borderRadius: '12px',
            background: 'var(--color-bg-darker)',
            border: '1px solid var(--color-border-subtle)',
            marginBottom: '20px',
            flexWrap: 'wrap'
          }}
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTabId(tab.id)}
                style={{
                  flex: '1 1 auto',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  transition: 'all 0.2s ease',
                  background: isActive ? 'var(--color-persimmon)' : 'transparent',
                  color: isActive ? 'var(--color-ink)' : 'var(--color-text-muted)'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {/* Header Card */}
            <div
              style={{
                background: 'var(--color-plum)',
                borderRadius: '14px',
                padding: '20px',
                marginBottom: '16px',
                border: '1px solid rgba(216, 205, 232, 0.14)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    color: 'var(--color-lavender)'
                  }}
                >
                  {activeTab.eyebrow}
                </span>
                <Sparkles size={15} style={{ color: 'var(--color-persimmon)' }} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: '#F7F4EF',
                  margin: '0 0 8px 0',
                  lineHeight: 1.25
                }}
              >
                {activeTab.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#D8CDE8', lineHeight: 1.5 }}>
                {activeTab.summary}
              </p>
            </div>

            {/* Interactive Checklist Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
              {activeTab.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'var(--color-bg-darker)',
                    border: '1px solid var(--color-border-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {idx === 0 ? (
                      <Compass size={16} style={{ color: 'var(--color-persimmon)' }} />
                    ) : idx === 1 ? (
                      <Layers size={16} style={{ color: 'var(--color-lavender)' }} />
                    ) : (
                      <ShieldCheck size={16} style={{ color: 'var(--color-sage)' }} />
                    )}
                    <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--color-text-main)' }}>
                      {item.label}
                    </span>
                  </div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: 'var(--color-growth-bg)',
                      color: 'var(--color-success)',
                      border: '1px solid var(--color-growth-border)'
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {item.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Footer Action Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '14px',
                borderTop: '1px solid var(--color-border-subtle)',
                fontSize: '0.84rem'
              }}
            >
              <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={14} style={{ color: 'var(--color-sage)' }} />
                {activeTab.footerLeft}
              </span>
              <a
                href={activeTab.footerHref}
                style={{
                  color: 'var(--color-persimmon)',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  textDecoration: 'none'
                }}
              >
                {activeTab.footerRight} <ArrowRight size={14} />
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default HeroRightVisual;
