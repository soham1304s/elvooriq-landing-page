import React, { useState } from 'react';
import { Send, MessageCircle, Mail, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fadeInUp, staggerContainer, fadeInLeft, fadeInRight } from '../utils/animations';
import './ContactSection.css';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '', consent: false });
  const [status, setStatus] = useState({ state: 'idle', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.consent) {
      setStatus({ state: 'error', text: 'Please confirm the Privacy Policy consent before submitting.' });
      return;
    }
    setStatus({ state: 'submitting', text: '' });
    try {
      const res = await fetch(`${API_URL}/api/admin/partner-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: formData.name,
          email: formData.email,
          inquiryType: formData.subject || 'General Inquiry',
          message: formData.message
        })
      });
      if (res.ok) {
        setStatus({ state: 'success', text: 'Thank you. Your inquiry has been received and our team will respond shortly.' });
        setFormData({ name: '', email: '', subject: '', message: '', consent: false });
      } else {
        setStatus({ state: 'error', text: 'Unable to submit right now. Please email hr@elvooriq.com directly.' });
      }
    } catch {
      setStatus({ state: 'error', text: 'Network error. Please email hr@elvooriq.com directly.' });
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container container">

        {/* Header */}
        <motion.div
          className="contact-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div variants={fadeInUp} className="section-header-center">
            <span className="section-line"></span>
            <span className="section-subtitle">CONTACT US</span>
          </motion.div>
          <motion.h2 variants={fadeInUp} className="contact-title">
            Let's Start a<br />
            <span className="title-highlight">Conversation</span>
          </motion.h2>
        </motion.div>

        {/* Content Grid */}
        <div className="contact-content">

          {/* Left Column: Form */}
          <motion.div
            className="contact-form-card"
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="contact-name">FULL NAME *</label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-email">EMAIL *</label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="contact-subject">SUBJECT</label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="Creator application or brand collaboration"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">MESSAGE *</label>
                <textarea
                  id="contact-message"
                  placeholder="Tell us how we can help..."
                  rows="5"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                ></textarea>
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.consent}
                  onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                  style={{ marginTop: '3px' }}
                  required
                />
                <span>
                  I agree to ELVOORIQ processing this inquiry in accordance with the{' '}
                  <Link to="/privacy-policy" style={{ color: '#D4AF37', textDecoration: 'underline' }}>Privacy Policy</Link>.
                </span>
              </label>

              {status.text && (
                <div style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: status.state === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  color: status.state === 'success' ? '#10B981' : '#EF4444'
                }}>
                  {status.state === 'success' && <CheckCircle2 size={16} />}
                  <span>{status.text}</span>
                </div>
              )}

              <button type="submit" className="submit-btn" disabled={status.state === 'submitting'}>
                {status.state === 'submitting' ? 'Sending...' : 'Send Message'} <Send size={16} className="btn-icon" />
              </button>
            </form>
          </motion.div>

          {/* Right Column: Contact Info & Map */}
          <motion.div
            className="contact-info-column"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >

            <motion.a
              variants={fadeInRight}
              href="https://wa.me/917665761616?text=Hi%20ELVOORIQ%2C%20I%20would%20like%20to%20get%20in%20touch!"
              target="_blank"
              rel="noopener noreferrer"
              className="info-card"
            >
              <div className="info-icon-wrapper whatsapp">
                <MessageCircle size={20} />
              </div>
              <div className="info-text">
                <span className="info-label">WHATSAPP</span>
                <span className="info-value">+91 7665761616</span>
                <span className="info-subtext">Direct messaging inquiry</span>
              </div>
              <ArrowRight size={16} className="info-arrow" />
            </motion.a>

            <motion.a variants={fadeInRight} href="mailto:hr@elvooriq.com" className="info-card">
              <div className="info-icon-wrapper email">
                <Mail size={20} />
              </div>
              <div className="info-text">
                <span className="info-label">EMAIL</span>
                <span className="info-value">hr@elvooriq.com</span>
                <span className="info-subtext">Business &amp; creator inquiries</span>
              </div>
              <ArrowRight size={16} className="info-arrow" />
            </motion.a>

            <motion.div variants={fadeInRight} className="info-card">
              <div className="info-icon-wrapper instagram">
                <MapPin size={20} />
              </div>
              <div className="info-text">
                <span className="info-label">OFFICE</span>
                <span className="info-value">Gurugram, Haryana</span>
                <span className="info-subtext">Sector 10A, Gurugram 122001, India</span>
              </div>
            </motion.div>

            {/* Map Widget */}
            <motion.div variants={fadeInUp} className="map-widget">
              <div className="map-grid-bg"></div>

              <div className="map-pin-container">
                <div className="map-pin-pulse"></div>
                <div className="map-pin">
                  <MapPin size={18} fill="#E5C158" color="#E5C158" />
                </div>
              </div>

              <div className="map-tooltip">
                <div className="map-tooltip-content">
                  <div className="map-tooltip-icon">
                    <MapPin size={22} className="hq-pin-icon" />
                  </div>
                  <div className="map-tooltip-text">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span className="tooltip-title">GURUGRAM HEADQUARTERS</span>
                      <span style={{ fontSize: '0.7rem', color: '#E5C158', fontFamily: 'monospace', background: 'rgba(216, 205, 232,0.15)', padding: '2px 6px', borderRadius: '4px' }}>28.4504° N, 77.0097° E</span>
                    </div>
                    <span className="tooltip-sub">
                      50-1, Vishwakarma Nagar, Sector 10A, Gurugram, Haryana 122001, India
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
