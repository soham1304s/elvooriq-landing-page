import React, { useState } from 'react';
import PageLayout from '../../components/PageLayout';
import { BookOpen, Calendar, Tag, Clock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { articlesData } from '../../data/articlesData';
import JournalArticlesModal from '../../components/JournalArticlesModal';
import '../PageStyles.css';

const BlogPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = ['ALL', ...Array.from(new Set(articlesData.map(a => a.category)))];
  const filteredArticles = selectedCategory === 'ALL'
    ? articlesData
    : articlesData.filter(a => a.category === selectedCategory);

  const openArticle = (id) => {
    setSelectedArticleId(id);
    setIsModalOpen(true);
  };

  return (
    <PageLayout>
      <div className="page-hero hero-blog">
        <div className="page-hero-badge">ELVOORIQ EDITORIAL</div>
        <h1 className="page-hero-title">The Creator <span className="title-accent">Perspective</span></h1>
        <p className="page-hero-subtitle">
          Practical guides from the Elvooriq Editorial Team on creator management, brand collaboration agreements, and sustainable digital workflows.
        </p>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                border: '1px solid var(--color-border-gold)',
                background: selectedCategory === cat ? 'var(--color-primary)' : 'transparent',
                color: selectedCategory === cat ? '#0B0D11' : 'var(--color-text-main)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="container page-content-section">
        <div className="features-grid">
          {filteredArticles.map((article, idx) => (
            <motion.article
              key={article.id}
              className="glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              onClick={() => openArticle(article.id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="card-icon"><BookOpen size={26} /></div>
              <p style={{ color: 'var(--color-primary)', fontSize: '0.82rem', fontWeight: 600, marginBottom: '8px' }}>
                <Tag size={12} style={{ display: 'inline', marginRight: '4px' }} /> {article.category}
                {' · '}
                <Calendar size={12} style={{ display: 'inline', marginRight: '4px' }} /> {article.date}
                {' · '}
                <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} /> {article.readTime}
              </p>
              <h2 className="card-title" style={{ fontSize: '1.2rem' }}>{article.title}</h2>
              <p className="card-desc">{article.snippet}</p>
              <p style={{ marginTop: '14px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Read Guide <ArrowRight size={15} />
              </p>
            </motion.article>
          ))}
        </div>

        <div className="cta-banner">
          <h2 className="cta-title">Have a Topic or Collaboration Question?</h2>
          <p className="cta-desc">Reach out directly to our creator operations team for guidance or partnership inquiries.</p>
          <Link to="/company/contact" className="btn-cta">
            Contact ELVOORIQ <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <JournalArticlesModal
            initialArticleId={selectedArticleId}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </PageLayout>
  );
};

export default BlogPage;
