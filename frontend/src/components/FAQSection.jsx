import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import './FAQSection.css';

const faqs = [
  {
    question: "What is ELVOORIQ and when was it launched?",
    answer: "ELVOORIQ is a creator-focused talent management and digital creator services company launched in 2026. We work to build meaningful, transparent connections between digital creators, their communities, and aligned brands."
  },
  {
    question: "Which services does ELVOORIQ currently provide?",
    answer: "We currently provide creator onboarding and profile review, talent representation and agreement coordination, brand collaboration intake, and creator workflow guidance. Additional tools such as our dedicated mobile studio app and automated multi-platform analytics are currently under development."
  },
  {
    question: "How can creators apply to join ELVOORIQ?",
    answer: "Creators can apply through our registration portal at elvooriq.com/register or reach out via our Contact page. Our team reviews applications individually based on content consistency, audience engagement, and partnership fit."
  },
  {
    question: "How can brands enquire about a collaboration?",
    answer: "Brands can submit a collaboration inquiry using the contact form on our website or by emailing hr@elvooriq.com with campaign goals, timelines, and creator categories."
  },
  {
    question: "Who retains ownership of creator content and intellectual property?",
    answer: "Creators retain 100% ownership of their original content, recordings, and personal likeness. Any usage rights for brand collaborations are agreed upon explicitly on a per-campaign basis."
  },
  {
    question: "Where does ELVOORIQ operate?",
    answer: "ELVOORIQ operates from Gurugram, Haryana, India (50-1, Vishwakarma Nagar, Sector 10A, Gurugram 122001) and collaborates digitally with creators and brand partners."
  },
  {
    question: "How do fees and commissions work?",
    answer: "Specific management or collaboration fee structures are shared transparently during onboarding and documented in writing before any representation or campaign begins."
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-section" id="faq">
      <div className="faq-container container">

        {/* Header */}
        <motion.div
          className="faq-header"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div variants={fadeInUp} className="section-header-center">
            <span className="section-line"></span>
            <span className="section-subtitle">FAQ</span>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="faq-title">
            Questions We<br />
            <span className="title-highlight">Hear Most Often</span>
          </motion.h2>
        </motion.div>

        {/* FAQ List */}
        <motion.div
          className="faq-list"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {faqs.map((faq, index) => (
            <motion.div
              variants={fadeInUp}
              className={`faq-card ${openIndex === index ? 'open' : ''}`}
              key={index}
              onClick={() => toggleFAQ(index)}
            >
              <div className="faq-question-row">
                <h4 className="faq-question">{faq.question}</h4>
                <motion.button
                  className="faq-toggle-btn"
                  animate={{ rotate: openIndex === index ? 45 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Plus size={16} />
                </motion.button>
              </div>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    className="faq-answer-wrapper"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div className="faq-answer">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default FAQSection;
