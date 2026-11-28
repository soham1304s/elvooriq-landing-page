import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Radio, Gamepad2, Trophy, Video, ArrowRight, ShieldCheck } from 'lucide-react';
import './LiveShowcaseSection.css';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const LiveShowcaseSection = () => {
  const [counts, setCounts] = useState({ live: 0, games: 5, challenges: 3 });

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/live/discover`).then((r) => r.json()).catch(() => null),
      fetch(`${API_URL}/api/live/games`).then((r) => r.json()).catch(() => null)
    ]).then(([disc, games]) => {
      setCounts({
        live: disc?.liveStreams?.length || 0,
        games: games?.games?.length || 5,
        challenges: disc?.featuredChallenges?.length || 3
      });
    });
  }, []);

  const cards = [
    {
      to: '/live',
      icon: <Radio size={20} />,
      title: 'Live Creator Streams',
      desc: 'Watch real-time creator broadcasts, join moderated live chat, and follow your favorite hosts.',
      foot: counts.live > 0 ? `${counts.live} live now` : 'Explore Live Hub'
    },
    {
      to: '/live/games',
      icon: <Gamepad2 size={20} />,
      title: 'Interactive Play Zone',
      desc: 'Play Quick Quiz, Word Challenge, Creator Trivia, Reaction Challenge, and Team Challenge for free.',
      foot: `${counts.games} free mini-games`
    },
    {
      to: '/live/challenges',
      icon: <Trophy size={20} />,
      title: 'Challenge Arena',
      desc: 'Compete in community challenges with transparent criteria and earn digital badges & certificates.',
      foot: `${counts.challenges} open challenges`
    },
    {
      to: '/creator/studio',
      icon: <Video size={20} />,
      title: 'Creator Studio',
      desc: 'Go live from your browser with WebRTC, schedule broadcasts, and manage contracted brand campaigns.',
      foot: 'Open Broadcast Studio'
    }
  ];

  return (
    <section className="live-home-showcase" aria-label="ELVOORIQ LIVE Experience">
      <div className="container">
        <motion.div
          className="live-home-header"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="live-home-eyebrow">
              <span className="live-home-dot" />
              NEW · ELVOORIQ LIVE
            </div>
            <h2 className="live-home-title">
              DON&apos;T JUST WATCH. <span>BE PART OF IT.</span>
            </h2>
            <p className="live-home-sub">
              Step into Elvooriq&apos;s interactive entertainment hub—stream live, play free social mini-games, climb verified leaderboards, and join creator-led challenges.
            </p>
          </div>

          <div className="live-home-actions">
            <Link to="/live" className="live-home-btn-primary">
              <Radio size={17} /> Enter ELVOORIQ LIVE
            </Link>
            <Link to="/register" className="live-home-btn-secondary">
              Join Free Today <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>

        <div className="live-home-grid">
          {cards.map((card) => (
            <Link key={card.to} to={card.to} className="live-home-card">
              <div>
                <div className="live-home-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
              <span className="live-home-card-foot">
                {card.foot} <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>

        <div className="live-home-trust-bar">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={17} />
            100% Free-to-Play Interactive Entertainment • Zero Wagering • Server-Verified Leaderboards
          </span>
          <Link to="/live/leaderboards" style={{ color: '#F7F4EF', fontWeight: 600, textDecoration: 'none' }}>
            View Live Leaderboards →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LiveShowcaseSection;
