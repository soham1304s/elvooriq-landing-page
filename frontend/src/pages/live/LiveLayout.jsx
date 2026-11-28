import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Radio,
  Gamepad2,
  Trophy,
  BarChart3,
  Users,
  Video,
  Wallet,
  ArrowLeft,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import logoImg from '../../assets/logo.png';
import './ElvooriqLive.css';

const LiveLayout = ({ children }) => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('elvooriq_user') || 'null');
    } catch {
      return null;
    }
  })();

  const navItems = [
    { to: '/live', label: 'Explore Live', icon: <Radio size={15} /> },
    { to: '/live/games', label: 'Play Zone', icon: <Gamepad2 size={15} /> },
    { to: '/live/challenges', label: 'Challenge Arena', icon: <Trophy size={15} /> },
    { to: '/live/leaderboards', label: 'Leaderboards', icon: <BarChart3 size={15} /> },
    { to: '/live/creators', label: 'Creators', icon: <Users size={15} /> }
  ];

  return (
    <div className="el-live-shell">
      <header className="el-live-subnav">
        <div className="el-live-subnav-inner">
          <Link to="/live" className="el-live-brand">
            <img src={logoImg} alt="Elvooriq" style={{ height: 26, width: 'auto' }} />
            <span className="el-live-brand-badge">
              <span className="el-live-pulse" />
              LIVE
            </span>
          </Link>

          <nav className="el-live-nav-links" aria-label="Elvooriq Live Navigation">
            {navItems.map((item) => {
              const active =
                item.to === '/live'
                  ? location.pathname === '/live' || location.pathname === '/live/explore'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`el-live-nav-link ${active ? 'active' : ''}`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="el-live-nav-actions">
            <button
              type="button"
              onClick={toggleTheme}
              className="el-btn-ghost"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{ padding: '8px 10px' }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {user ? (
              <>
                <Link to="/creator/studio" className="el-btn-primary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
                  <Video size={15} /> Go Live Studio
                </Link>
                <Link to="/creator/earnings" className="el-btn-ghost">
                  <Wallet size={15} /> Earnings
                </Link>
              </>
            ) : (
              <Link to="/login" className="el-btn-primary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
                Join / Sign In
              </Link>
            )}
            <Link to="/" className="el-btn-ghost" title="Back to main Elvooriq website">
              <ArrowLeft size={14} /> Main Site
            </Link>
          </div>
        </div>
      </header>

      <main className="el-live-container">{children}</main>
    </div>
  );
};

export default LiveLayout;
