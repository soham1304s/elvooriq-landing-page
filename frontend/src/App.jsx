import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import WhatsAppButton from './components/WhatsAppButton';
import SEOHead from './components/SEOHead';
import { ThemeProvider } from './context/ThemeContext';
import './App.css';

// Lazy-loaded Auth & Internal Portals (prevents bloating the public landing bundle)
const SplitLogin = lazy(() => import('./pages/SplitLogin'));
const SplitRegister = lazy(() => import('./pages/SplitRegister'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AuthGateway = lazy(() => import('./pages/AuthGateway'));
const HRAdminPanel = lazy(() => import('./pages/HRAdminPanel'));
const EmployeeWorkspacePortal = lazy(() => import('./pages/EmployeeWorkspacePortal'));
const CandidateOnboardingPortal = lazy(() => import('./pages/CandidateOnboardingPortal'));
const CreatorPortal = lazy(() => import('./pages/CreatorPortal'));

// Lazy-loaded ELVOORIQ LIVE Platform Pages
const LiveExplorePage = lazy(() => import('./pages/live/LiveExplorePage'));
const LiveWatchPage = lazy(() => import('./pages/live/LiveWatchPage'));
const PlayZonePage = lazy(() => import('./pages/live/PlayZonePage'));
const ChallengeArenaPage = lazy(() => import('./pages/live/ChallengeArenaPage'));
const LeaderboardsPage = lazy(() => import('./pages/live/LeaderboardsPage'));
const LiveCreatorsPage = lazy(() => import('./pages/live/LiveCreatorsPage'));
const CreatorStudioPage = lazy(() => import('./pages/live/CreatorStudioPage'));
const CreatorEarningsPage = lazy(() => import('./pages/live/CreatorEarningsPage'));
const AdminLiveConsolePage = lazy(() => import('./pages/live/AdminLiveConsolePage'));

// Lazy-loaded SEO Acquisition Pages
const CreatorApplyPage = lazy(() => import('./pages/seo/CreatorApplyPage'));
const BrandsPartnerPage = lazy(() => import('./pages/seo/BrandsPartnerPage'));

// Lazy-loaded Platform, Service, Company & Legal Pages
const LiveStreamingPage = lazy(() => import('./pages/platform/LiveStreamingPage'));
const AnalyticsPage = lazy(() => import('./pages/platform/AnalyticsPage'));
const BrandMarketplacePage = lazy(() => import('./pages/platform/BrandMarketplacePage'));
const MobileAppPage = lazy(() => import('./pages/platform/MobileAppPage'));

const CreatorManagementPage = lazy(() => import('./pages/services/CreatorManagementPage'));
const BrandPartnershipsPage = lazy(() => import('./pages/services/BrandPartnershipsPage'));
const GrowthStrategyPage = lazy(() => import('./pages/services/GrowthStrategyPage'));
const TrainingMentorshipPage = lazy(() => import('./pages/services/TrainingMentorshipPage'));
const TechnicalSupportPage = lazy(() => import('./pages/services/TechnicalSupportPage'));

const AboutUsPage = lazy(() => import('./pages/company/AboutUsPage'));
const CareersPage = lazy(() => import('./pages/company/CareersPage'));
const PressKitPage = lazy(() => import('./pages/company/PressKitPage'));
const CreatorStoriesPage = lazy(() => import('./pages/company/CreatorStoriesPage'));
const BlogPage = lazy(() => import('./pages/company/BlogPage'));
const ContactPage = lazy(() => import('./pages/company/ContactPage'));

const PrivacyPolicyPage = lazy(() => import('./pages/legal/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/legal/TermsOfServicePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const RouteFallback = () => (
  <div
    style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--color-text-muted)',
      fontSize: '0.9rem'
    }}
  >
    Loading...
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <Router>
        <SEOHead />
        <div className="app-container">
          <WhatsAppButton />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Main Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<AuthGateway />} />
              <Route path="/login-classic" element={<SplitLogin />} />
              <Route path="/register" element={<SplitRegister />} />
              <Route path="/onboard/:userId" element={<CandidateOnboardingPortal />} />

              {/* Enterprise Multi-Role Gateways */}
              <Route
                path="/admin-panel"
                element={
                  <RoleRoute allowedRoles={['ADMIN']}>
                    <HRAdminPanel />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <RoleRoute allowedRoles={['ADMIN']}>
                    <HRAdminPanel />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin-legacy"
                element={
                  <RoleRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </RoleRoute>
                }
              />
              <Route
                path="/workspace-portal"
                element={
                  <RoleRoute allowedRoles={['ADMIN', 'EMPLOYEE']}>
                    <EmployeeWorkspacePortal />
                  </RoleRoute>
                }
              />

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <CreatorPortal />
                  </ProtectedRoute>
                }
              />

              {/* ELVOORIQ LIVE Routes */}
              <Route path="/live" element={<LiveExplorePage />} />
              <Route path="/live/explore" element={<LiveExplorePage />} />
              <Route path="/live/games" element={<PlayZonePage />} />
              <Route path="/live/challenges" element={<ChallengeArenaPage />} />
              <Route path="/live/events" element={<ChallengeArenaPage />} />
              <Route path="/live/leaderboards" element={<LeaderboardsPage />} />
              <Route path="/live/creators" element={<LiveCreatorsPage />} />
              <Route path="/live/:streamId" element={<LiveWatchPage />} />

              <Route
                path="/creator/studio"
                element={
                  <ProtectedRoute>
                    <CreatorStudioPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/creator/dashboard"
                element={
                  <ProtectedRoute>
                    <CreatorStudioPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/creator/earnings"
                element={
                  <ProtectedRoute>
                    <CreatorEarningsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/creator/campaigns"
                element={
                  <ProtectedRoute>
                    <CreatorEarningsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/live"
                element={
                  <RoleRoute allowedRoles={['ADMIN', 'EMPLOYEE']}>
                    <AdminLiveConsolePage />
                  </RoleRoute>
                }
              />

              {/* Dedicated SEO Acquisition Routes */}
              <Route path="/creators/apply" element={<CreatorApplyPage />} />
              <Route path="/brands" element={<BrandsPartnerPage />} />

              {/* Platform Routes */}
              <Route path="/platform/live-streaming" element={<LiveStreamingPage />} />
              <Route path="/platform/analytics" element={<AnalyticsPage />} />
              <Route path="/platform/brand-marketplace" element={<BrandMarketplacePage />} />
              <Route path="/platform/mobile-app" element={<MobileAppPage />} />

              {/* Services Routes */}
              <Route path="/services/creator-management" element={<CreatorManagementPage />} />
              <Route path="/services/brand-partnerships" element={<BrandPartnershipsPage />} />
              <Route path="/services/growth-strategy" element={<GrowthStrategyPage />} />
              <Route path="/services/training-mentorship" element={<TrainingMentorshipPage />} />
              <Route path="/services/technical-support" element={<TechnicalSupportPage />} />

              {/* Company Routes */}
              <Route path="/company/about" element={<AboutUsPage />} />
              <Route path="/company/careers" element={<CareersPage />} />
              <Route path="/company/press-kit" element={<PressKitPage />} />
              <Route path="/company/creator-stories" element={<CreatorStoriesPage />} />
              <Route path="/company/blog" element={<BlogPage />} />
              <Route path="/company/contact" element={<ContactPage />} />

              {/* Legal Routes */}
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-service" element={<TermsOfServicePage />} />

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
