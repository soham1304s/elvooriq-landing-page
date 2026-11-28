import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import logoImg from '../assets/logo.png';
import { socket } from '../socket/socketManager';
import './SplitRegister.css';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:5000');

const SplitRegister = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    reg_password: '',
    confirm_password: '',
    age: '',
    country: '',
    whatsapp: '',
    platform: '',
    experience: '',
    bio: ''
  });
  
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    // Start auth session when component mounts
    const initSession = async () => {
      try {
        const response = await axios.post(`${API_URL}/api/auth/start`, {
          flowType: 'register',
          initialStep: 'step_1'
        });
        if (response.data.success) {
          setSessionId(response.data.sessionId);
          socket.emit('auth:start', {
            sessionId: response.data.sessionId,
            step: 'step_1'
          });
        }
      } catch (err) {
        console.error('Failed to start session', err);
      }
    };
    initSession();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    setError('');
    if (currentStep === 1) {
      if (!formData.fullName.trim() || !formData.email.trim() || !formData.reg_password) {
        setError('Please fill in all required fields.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (formData.reg_password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (formData.reg_password !== formData.confirm_password) {
        setError('Passwords do not match.');
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.age || !formData.country.trim()) {
        setError('Please fill in your age and country.');
        return;
      }
      if (Number(formData.age) < 18) {
        setError('You must be at least 18 years old to register.');
        return;
      }
    }
    
    const nextStepNum = currentStep + 1;
    setCurrentStep(nextStepNum);
    
    // Save progress and emit socket event
    if (sessionId) {
      const progress = Math.round(((nextStepNum - 1) / 3) * 100);
      axios.post(`${API_URL}/api/auth/save-progress`, {
        sessionId,
        step: `step_${nextStepNum}`,
        answers: formData,
        progress
      }).catch(err => console.error(err));

      socket.emit('auth:progress', {
        sessionId,
        step: `step_${nextStepNum}`,
        progress
      });
    }
  };

  const handleBack = () => {
    setError('');
    const prevStepNum = currentStep - 1;
    setCurrentStep(prevStepNum);
    
    // Update progress on back navigation
    if (sessionId) {
      const progress = Math.round(((prevStepNum - 1) / 3) * 100);
      socket.emit('auth:progress', {
        sessionId,
        step: `step_${prevStepNum}`,
        progress
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep !== 3) {
      handleNext();
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, formData);
      if (response.data.success) {
        if (response.data.requiresApproval) {
          navigate('/login', {
            state: { message: response.data.message || 'Registration successful! Your account is pending admin approval.' }
          });
          return;
        }

        if (response.data.token) {
          localStorage.setItem('elvooriq_token', response.data.token);
          localStorage.setItem('token', response.data.token);
        }
        if (response.data.sessionId) {
          localStorage.setItem('elvooriq_session_id', response.data.sessionId);
        }
        if (response.data.loginTime) {
          localStorage.setItem('elvooriq_login_time', response.data.loginTime);
        }
        if (response.data.user) {
          localStorage.setItem('elvooriq_user', JSON.stringify(response.data.user));
          if (response.data.user.id) {
            localStorage.setItem('elvooriq_userId', response.data.user.id);
          }
          if (response.data.user.role === 'ADMIN') {
            localStorage.setItem('elvooriq_admin_auth', 'true');
          }
        }
        
        // Emit success event
        if (sessionId || response.data.sessionId) {
          socket.emit('auth:success', {
            sessionId: response.data.sessionId || sessionId,
            flowType: 'register'
          });
        }

        setSuccessMsg('Account created successfully! Redirecting to your portal...');
        setTimeout(() => navigate('/dashboard'), 900);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="split-reg-container">
      {/* LEFT PANEL */}
      <div className="split-reg-left">
        <div className="sr-left-content">
          <div className="sr-logo">
            <img src={logoImg} alt="ELVOORIQ Logo" style={{ height: '60px', width: 'auto' }} />
          </div>
          
          <div className="sr-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <polyline points="17 11 19 13 23 9"></polyline>
            </svg>
            <span className="pill-badge">CREATOR ONBOARDING · 2026</span>
          </div>

          <h1 className="sr-heading">
            Start Your<br />
            <span>Creator Journey</span>
          </h1>

          <p className="sr-desc">
            Apply to join Elvooriq — a creator-focused company launched in 2026 connecting creators, digital communities, and brands.
          </p>

          <div className="sr-features">
            <div className="sr-feature-item">
              <div className="sr-feature-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <p>1:1 application and channel format review</p>
            </div>
            <div className="sr-feature-item">
              <div className="sr-feature-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <p>100% creator ownership of content and likeness</p>
            </div>
            <div className="sr-feature-item">
              <div className="sr-feature-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
              </div>
              <p>Clear campaign briefs and written terms upfront</p>
            </div>
            <div className="sr-feature-item">
              <div className="sr-feature-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
              <p>Direct coordination with our creator operations team</p>
            </div>
          </div>

          <div className="sr-steps-indicator">
            <h4>APPLICATION STEPS</h4>
            <div className={`step-item ${currentStep >= 1 ? 'active' : ''}`}>
              <div className="step-num">1</div>
              <span>Account</span>
              <span className="arrow">›</span>
            </div>
            <div className={`step-item ${currentStep >= 2 ? 'active' : ''}`}>
              <div className="step-num">2</div>
              <span>Profile</span>
              <span className="arrow">›</span>
            </div>
            <div className={`step-item ${currentStep >= 3 ? 'active' : ''}`}>
              <div className="step-num">3</div>
              <span>Platform</span>
              <span className="arrow">›</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL (FORM) */}
      <div className="split-reg-right">
        <div className="sr-form-container">
          <div className="sr-mobile-logo">
            <img src={logoImg} alt="ELVOORIQ Logo" style={{ height: '64px' }} />
          </div>
          <h2 className="sr-form-title">Create your account</h2>
          <p className="sr-form-subtitle">Start your creator journey with ELVOORIQ</p>

          <div className="sr-top-stepper">
            <div className={`ts-item ${currentStep >= 1 ? 'active' : ''}`}>
              <div className="ts-num">1</div> Account
            </div>
            <div className="ts-line"></div>
            <div className={`ts-item ${currentStep >= 2 ? 'active' : ''}`}>
              <div className="ts-num">2</div> Profile
            </div>
            <div className="ts-line"></div>
            <div className={`ts-item ${currentStep >= 3 ? 'active' : ''}`}>
              <div className="ts-num">3</div> Platform
            </div>
          </div>

          <form onSubmit={handleSubmit} className="sr-form">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="sr-input-group">
                    <label>FULL NAME *</label>
                    <div className="sr-input-wrapper">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <input 
                        type="text" 
                        name="fullName"
                        placeholder="Your full name" 
                        value={formData.fullName}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="sr-input-group">
                    <label>EMAIL ADDRESS *</label>
                    <div className="sr-input-wrapper">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                        <polyline points="22,6 12,13 2,6"></polyline>
                      </svg>
                      <input 
                        type="email" 
                        name="email"
                        placeholder="you@example.com" 
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="sr-input-group">
                    <label>PASSWORD *</label>
                    <div className="sr-input-wrapper">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        name="reg_password"
                        placeholder="Create a strong password (min 8 chars)" 
                        value={formData.reg_password}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', color: 'inherit' }}
                      >
                        <svg className="sr-eye" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="sr-input-group">
                    <label>CONFIRM PASSWORD *</label>
                    <div className="sr-input-wrapper">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                      <input 
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirm_password"
                        placeholder="Re-enter your password" 
                        value={formData.confirm_password}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', color: 'inherit' }}
                      >
                        <svg className="sr-eye" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="sr-input-group">
                    <label>AGE *</label>
                    <div className="sr-input-wrapper">
                      <input 
                        type="number" 
                        name="age"
                        placeholder="e.g. 24" 
                        value={formData.age}
                        onChange={handleChange}
                        className="no-icon"
                      />
                    </div>
                  </div>

                  <div className="sr-input-group">
                    <label>COUNTRY *</label>
                    <div className="sr-input-wrapper">
                      <input 
                        type="text" 
                        name="country"
                        placeholder="Where are you located?" 
                        value={formData.country}
                        onChange={handleChange}
                        className="no-icon"
                      />
                    </div>
                  </div>

                  <div className="sr-input-group">
                    <label>WHATSAPP NUMBER (Optional)</label>
                    <div className="sr-input-wrapper">
                      <input 
                        type="tel" 
                        name="whatsapp"
                        placeholder="Include country code" 
                        value={formData.whatsapp}
                        onChange={handleChange}
                        className="no-icon"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="sr-input-group">
                    <label>PRIMARY PLATFORM</label>
                    <select 
                      name="platform" 
                      value={formData.platform} 
                      onChange={handleChange}
                      className="sr-select"
                    >
                      <option value="">Select Platform</option>
                      <option value="twitch">Twitch</option>
                      <option value="youtube">YouTube Live</option>
                      <option value="tiktok">TikTok Live</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="sr-input-group">
                    <label>EXPERIENCE LEVEL</label>
                    <select 
                      name="experience" 
                      value={formData.experience} 
                      onChange={handleChange}
                      className="sr-select"
                    >
                      <option value="">Select Experience</option>
                      <option value="beginner">Just starting out</option>
                      <option value="intermediate">Part-time creator</option>
                      <option value="pro">Full-time professional</option>
                    </select>
                  </div>

                  <div className="sr-input-group">
                    <label>SHORT BIO</label>
                    <div className="sr-input-wrapper">
                      <textarea 
                        name="bio"
                        placeholder="Tell us a little about your content..." 
                        value={formData.bio}
                        onChange={handleChange}
                        rows="4"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && <div className="sr-error">{error}</div>}
            {successMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--color-growth-bg)', color: 'var(--color-success)', border: '1px solid var(--color-growth-border)', fontSize: '0.85rem', marginBottom: '12px' }}>
                {successMsg}
              </div>
            )}

            <div className="sr-actions">
              {currentStep > 1 && (
                <button type="button" onClick={handleBack} className="sr-btn-back" disabled={isLoading}>
                  Back
                </button>
              )}
              
              <button type="submit" className="sr-btn-next" disabled={isLoading}>
                {isLoading ? 'Processing...' : currentStep === 3 ? 'Complete Registration' : 'Continue →'}
              </button>
            </div>

            {currentStep === 1 && (
              <div className="sr-login-link">
                Already have an account? <Link to="/login">Sign in</Link>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default SplitRegister;
