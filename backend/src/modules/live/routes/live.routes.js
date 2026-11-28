const express = require('express');
const jwt = require('jsonwebtoken');
const { getSecret } = require('../../../config/secrets');
const authorize = require('../../../middlewares/rbac');
const { requireFlag } = require('../services/featureFlags.service');
const liveController = require('../controllers/live.controller');
const gamesController = require('../controllers/games.controller');
const challengesController = require('../controllers/challenges.controller');
const contractsController = require('../controllers/contracts.controller');

const router = express.Router();

// Optional auth middleware for public discovery / viewer pages that also personalize if logged in
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.split(' ')[1], getSecret('JWT_SECRET'));
    } catch (_) {}
  }
  next();
};

// Public Config & Discovery
router.get('/config', liveController.getPublicConfig);
router.get('/discover', optionalAuth, liveController.discover);
router.get('/creators', liveController.getCreatorDirectory);
router.get('/streams/:id', optionalAuth, liveController.getStreamDetails);

// Viewer Session & Community Safety
router.post('/streams/:id/join', optionalAuth, liveController.joinStream);
router.post('/streams/:id/leave', optionalAuth, liveController.leaveStream);
router.post('/creators/:creatorId/follow', authorize(), liveController.toggleFollow);
router.post('/report', optionalAuth, liveController.fileReport);
router.post('/block', authorize(), liveController.blockUser);
router.get('/notifications', authorize(), liveController.getNotifications);

// Creator Streaming Studio
router.get('/settings', authorize(), liveController.getSettings);
router.get('/youtube/auth', authorize(), liveController.connectYouTube);
router.get('/youtube/callback', liveController.youtubeCallback);
router.get('/my-streams', authorize(), liveController.getMyStreams);
router.post('/streams', authorize(['CREATOR', 'ADMIN', 'EMPLOYEE']), requireFlag('LIVE_STREAMING_ENABLED'), liveController.createStream);
router.post('/schedule', authorize(['CREATOR', 'ADMIN', 'EMPLOYEE']), requireFlag('LIVE_STREAMING_ENABLED'), liveController.scheduleStream);
router.post('/streams/:id/token', authorize(), requireFlag('LIVE_STREAMING_ENABLED'), liveController.generateStreamToken);
router.post('/streams/:id/start', authorize(['CREATOR', 'ADMIN', 'EMPLOYEE']), requireFlag('LIVE_STREAMING_ENABLED'), liveController.startStream);
router.post('/streams/:id/end', authorize(['CREATOR', 'ADMIN', 'EMPLOYEE']), liveController.endStream);

// Play Zone (Free-to-Play Mini-Games)
router.get('/games', optionalAuth, requireFlag('FREE_GAMES_ENABLED'), gamesController.listGames);
router.post('/games/:slug/start', authorize(), requireFlag('FREE_GAMES_ENABLED'), gamesController.startGameSession);
router.post('/games/:slug/submit', authorize(), requireFlag('FREE_GAMES_ENABLED'), gamesController.submitGameResult);
router.get('/leaderboards', requireFlag('FREE_GAMES_ENABLED'), gamesController.getLeaderboards);

// Challenge Arena
router.get('/challenges', optionalAuth, requireFlag('CHALLENGES_ENABLED'), challengesController.listChallenges);
router.get('/challenges/:id', optionalAuth, requireFlag('CHALLENGES_ENABLED'), challengesController.getChallengeDetails);
router.post('/challenges', authorize(['ADMIN', 'CREATOR']), requireFlag('CHALLENGES_ENABLED'), challengesController.createChallenge);
router.post('/challenges/:id/join', authorize(), requireFlag('CHALLENGES_ENABLED'), challengesController.joinChallenge);
router.post('/challenges/:id/submit', authorize(), requireFlag('CHALLENGES_ENABLED'), challengesController.submitEntry);
router.post('/challenges/submissions/:submissionId/evaluate', authorize(['ADMIN']), challengesController.evaluateSubmission);
router.post('/challenges/:id/publish', authorize(['ADMIN']), challengesController.publishResults);
router.post('/challenges/submissions/:submissionId/dispute', authorize(), challengesController.disputeSubmission);

// Creator Contractual Compensation (Separate from Games)
router.get('/contracts/my', authorize(['CREATOR', 'ADMIN']), requireFlag('CREATOR_CONTRACT_PAYMENTS_ENABLED'), contractsController.getMyContracts);
router.post('/contracts/:id/accept', authorize(['CREATOR', 'ADMIN']), requireFlag('CREATOR_CONTRACT_PAYMENTS_ENABLED'), contractsController.acceptContract);
router.post('/contracts/:id/deliverables', authorize(['CREATOR', 'ADMIN']), requireFlag('CREATOR_CONTRACT_PAYMENTS_ENABLED'), contractsController.submitDeliverable);
router.post('/contracts/:id/dispute', authorize(['CREATOR', 'ADMIN']), requireFlag('CREATOR_CONTRACT_PAYMENTS_ENABLED'), contractsController.disputeContract);

// Admin & Moderation Controls
router.get('/admin/overview', authorize(['ADMIN', 'EMPLOYEE']), contractsController.getAdminOverview);
router.post('/admin/contracts', authorize(['ADMIN']), contractsController.createContract);
router.post('/admin/contracts/:id/approve', authorize(['ADMIN']), contractsController.approveContractAndInvoice);
router.post('/admin/invoices/:invoiceId/pay', authorize(['ADMIN']), contractsController.recordInvoicePayment);
router.post('/admin/rewards/:approvalId/approve', authorize(['ADMIN']), contractsController.approveReward);
router.post('/admin/streams/:id/terminate', authorize(['ADMIN', 'EMPLOYEE']), contractsController.terminateStream);
router.post('/admin/reports/:id/resolve', authorize(['ADMIN', 'EMPLOYEE']), contractsController.resolveReport);
router.patch('/admin/flags/:key', authorize(['ADMIN']), contractsController.toggleFeatureFlag);

module.exports = router;
