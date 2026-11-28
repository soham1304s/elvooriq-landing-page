import React from 'react';
import { Camera, Hash, Video, Briefcase, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fadeInUp, staggerContainer } from '../utils/animations';
import logoImg from '../assets/logo.png';
import './FooterSection.css';

const FooterSection = () => {
  return (
    <footer className="footer-section">
      <div className="container footer-container">

        {/* Top Content */}
        <motion.div
          className="footer-top"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >

          {/* Brand Column */}
          <motion.div variants={fadeInUp} className="footer-brand-col">
            <div className="footer-logo">
              <Link to="/">
                <img
                  src={logoImg}
                  alt="ELVOORIQ Logo"
                  style={{ height: '80px', width: 'auto', objectFit: 'contain', filter: 'drop-shadow(0 0 16px rgba(216, 205, 232, 0.25))' }}
                />
              </Link>
            </div>
            <p className="footer-description">
              A creator-focused company launched in 2026, working to build meaningful connections between creators, digital communities, and brands.
            </p>
            <div className="footer-socials">
              <a href="mailto:hr@elvooriq.com" className="social-link" aria-label="Email ELVOORIQ">hr@elvooriq.com</a>
            </div>
          </motion.div>

          {/* Links Columns */}
          <div className="footer-links-wrapper">

            <motion.div variants={fadeInUp} className="footer-links-col">
              <h4 className="footer-col-title">PLATFORM</h4>
              <ul className="footer-links">
                <li><Link to="/live">ELVOORIQ LIVE</Link></li>
                <li><Link to="/creators/apply">Apply as Creator</Link></li>
                <li><Link to="/brands">For Brands</Link></li>
                <li><Link to="/login">Creator Dashboard</Link></li>
                <li><Link to="/platform/live-streaming">Live Streaming</Link></li>
              </ul>
            </motion.div>

            <motion.div variants={fadeInUp} className="footer-links-col">
              <h4 className="footer-col-title">SERVICES</h4>
              <ul className="footer-links">
                <li><Link to="/services/creator-management">Creator Management</Link></li>
                <li><Link to="/services/brand-partnerships">Brand Partnerships</Link></li>
                <li><Link to="/services/growth-strategy">Growth Strategy</Link></li>
                <li><Link to="/services/training-mentorship">Training & Mentorship</Link></li>
                <li><Link to="/services/technical-support">Technical Support</Link></li>
              </ul>
            </motion.div>

            <motion.div variants={fadeInUp} className="footer-links-col">
              <h4 className="footer-col-title">COMPANY</h4>
              <ul className="footer-links">
                <li><Link to="/company/about">About Us</Link></li>
                <li><Link to="/company/careers">Careers</Link></li>
                <li><Link to="/company/press-kit">Press Kit</Link></li>
                <li><Link to="/company/creator-stories">Creator Stories</Link></li>
                <li><Link to="/company/blog">Blog</Link></li>
                <li><Link to="/company/contact">Contact</Link></li>
              </ul>
            </motion.div>

          </div>
        </motion.div>

        {/* Bottom Bar */}
        <motion.div
          className="footer-bottom"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <div className="footer-bottom-left">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <span className="footer-location" title="50-1, Vishwakarma Nagar, Sector 10A, Gurugram, Haryana 122001, India">
              <MapPin size={14} className="location-icon" /> Sector 10A, Gurugram, Haryana 122001, India • +91 7665761616
            </span>
          </div>

          <div className="footer-bottom-right">
            &copy; 2026 ELVOORIQ. All rights reserved. No upfront creator fees.
          </div>
        </motion.div>

      </div>
    </footer>
  );
};

export default FooterSection;
