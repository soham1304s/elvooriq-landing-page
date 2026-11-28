import React, { useState } from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import { articlesData } from '../data/articlesData';
import JournalArticlesModal from './JournalArticlesModal';
import './JournalSection.css';

const JournalSection = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState(null);

  const featuredArticles = articlesData.slice(0, 3);

  const handleOpenAll = (e) => {
    if (e) e.preventDefault();
    setSelectedArticleId(null);
    setIsModalOpen(true);
  };

  const handleOpenArticle = (id) => {
    setSelectedArticleId(id);
    setIsModalOpen(true);
  };

  return (
    <section className="journal-section" id="journal">
      <div className="journal-container container">

        {/* Header */}
        <motion.div
          className="journal-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div variants={fadeInUp} className="journal-header-left">
            <div className="section-header">
              <span className="section-line"></span>
              <span className="section-subtitle">EDITORIAL PUBLICATION</span>
            </div>
            <h2 className="journal-title">
              The Creator<br />
              <span className="title-highlight">Perspective</span>
            </h2>
          </motion.div>

          <motion.div variants={fadeInUp} className="journal-header-right">
            <button
              type="button"
              className="all-articles-link"
              onClick={handleOpenAll}
            >
              All Articles <ArrowRight size={16} />
            </button>
          </motion.div>
        </motion.div>

        {/* Article Grid */}
        <motion.div
          className="journal-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {featuredArticles.map((article) => (
            <motion.div
              variants={fadeInUp}
              className="article-card"
              key={article.id}
              onClick={() => handleOpenArticle(article.id)}
              style={{ cursor: 'pointer' }}
            >

              <div
                className="article-image-wrapper"
                style={{
                  background:
                    article.id === 1
                      ? 'linear-gradient(145deg, #33283F 0%, #19171F 100%)'
                      : article.id === 2
                      ? 'linear-gradient(145deg, #2B2129 0%, #19171F 100%)'
                      : 'linear-gradient(145deg, #222B25 0%, #19171F 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '24px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ zIndex: 1 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.14em',
                      color: 'var(--color-lavender)',
                      marginBottom: '6px'
                    }}
                  >
                    ISSUE 0{article.id} · 2026
                  </span>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: '#F7F4EF'
                    }}
                  >
                    {article.category}
                  </div>
                </div>
                <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                  {article.id === 1 && (
                    <>
                      <circle cx="36" cy="36" r="30" stroke="#D8CDE8" strokeOpacity="0.28" strokeWidth="1.5" />
                      <circle cx="36" cy="36" r="18" stroke="#E66B4E" strokeWidth="2" />
                      <circle cx="36" cy="36" r="6" fill="#A7B8A1" />
                    </>
                  )}
                  {article.id === 2 && (
                    <>
                      <rect x="10" y="16" width="32" height="32" rx="8" stroke="#D8CDE8" strokeOpacity="0.4" strokeWidth="1.5" />
                      <rect x="30" y="24" width="32" height="32" rx="8" stroke="#E66B4E" strokeWidth="2" />
                    </>
                  )}
                  {article.id === 3 && (
                    <>
                      <rect x="14" y="28" width="6" height="16" rx="3" fill="#A7B8A1" />
                      <rect x="26" y="16" width="6" height="40" rx="3" fill="#E66B4E" />
                      <rect x="38" y="22" width="6" height="28" rx="3" fill="#D8CDE8" />
                      <rect x="50" y="30" width="6" height="12" rx="3" fill="#A7B8A1" />
                    </>
                  )}
                </svg>
              </div>

              <div className="article-content">
                <span className="article-category">{article.category}</span>
                <h3 className="article-title">{article.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '8px 0 12px' }}>
                  {article.snippet}
                </p>

                <div className="article-meta">
                  <span className="article-date">{article.date}</span>
                  <span className="meta-dot">•</span>
                  <span className="article-read-time">
                    <Clock size={12} className="clock-icon" /> {article.readTime}
                  </span>
                </div>
              </div>

            </motion.div>
          ))}
        </motion.div>

      </div>

      {/* Articles Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <JournalArticlesModal
            initialArticleId={selectedArticleId}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default JournalSection;

