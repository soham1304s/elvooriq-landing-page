const jwt = require('jsonwebtoken');
const { getSecret } = require('../config/secrets');

/**
 * Generates a signed, expiring onboarding token scoped to a specific candidate userId.
 */
function signOnboardingToken(userId) {
  return jwt.sign(
    { userId, purpose: 'onboarding' },
    getSecret('JWT_SECRET'),
    { expiresIn: '14d' }
  );
}

/**
 * Middleware protecting candidate onboarding endpoints.
 * Permits either:
 *  - Authenticated ADMIN / EMPLOYEE, or the candidate themselves via Bearer JWT
 *  - A valid signed onboarding token (?token=... or x-onboarding-token) matching :userId
 */
function verifyOnboardingAccess(req, res, next) {
  try {
    const targetUserId = req.params.userId;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const onboardingToken = req.headers['x-onboarding-token'] || req.query.token;
    const tokenToVerify = bearerToken || onboardingToken;

    if (!tokenToVerify) {
      return res.status(401).json({
        success: false,
        message: 'Onboarding access token or authorization required.'
      });
    }

    const decoded = jwt.verify(tokenToVerify, getSecret('JWT_SECRET'));

    const isStaff = ['ADMIN', 'EMPLOYEE'].includes(decoded.role);
    const isOwnerUser = decoded.id && decoded.id === targetUserId;
    const isValidOnboardingToken = decoded.purpose === 'onboarding' && decoded.userId === targetUserId;

    if (!isStaff && !isOwnerUser && !isValidOnboardingToken) {
      return res.status(403).json({
        success: false,
        message: 'Access denied for this onboarding record.'
      });
    }

    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired onboarding token.',
      error: err.message
    });
  }
}

module.exports = { signOnboardingToken, verifyOnboardingAccess };
