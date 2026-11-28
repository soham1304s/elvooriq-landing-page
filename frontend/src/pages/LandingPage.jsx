import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import IntroLoader from '../components/IntroLoader';
import Header from '../components/Header';
import Hero from '../components/Hero';
import LiveShowcaseSection from '../components/LiveShowcaseSection';
import AboutSection from '../components/AboutSection';
import PillarsSection from '../components/PillarsSection';
import ServicesSection from '../components/ServicesSection';
import ResultsSection from '../components/ResultsSection';
import SuccessStoriesSection from '../components/SuccessStoriesSection';
import JournalSection from '../components/JournalSection';
import FAQSection from '../components/FAQSection';
import ContactSection from '../components/ContactSection';
import FooterSection from '../components/FooterSection';

function LandingPage() {
  const [introComplete, setIntroComplete] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('intro') === 'true' || urlParams.get('replay') === 'true') {
      sessionStorage.removeItem('elvooriq_intro_seen');
      setIntroComplete(false);
      return;
    }
    document.body.style.overflow = 'auto';
  }, []);

  const handleIntroComplete = () => {
    setIntroComplete(true);
    sessionStorage.setItem('elvooriq_intro_seen', 'true');
  };

  const handleReplayIntro = () => {
    sessionStorage.removeItem('elvooriq_intro_seen');
    setIntroComplete(false);
  };

  return (
    <>
      <AnimatePresence>
        {!introComplete && <IntroLoader onComplete={handleIntroComplete} />}
      </AnimatePresence>

      <Header />
      <main>
        <Hero animateHero={introComplete} />
        <LiveShowcaseSection />
        <AboutSection />
        <PillarsSection />
        <ServicesSection />
        <ResultsSection />
        <SuccessStoriesSection />
        <JournalSection />
        <FAQSection />
        <ContactSection />
      </main>
      <FooterSection />
    </>
  );
}

export default LandingPage;
