const crypto = require('crypto');

const ephemeralDevSecrets = {};

/**
 * Retrieves a required secret from environment variables.
 * Fails fast in production; generates an ephemeral per-process secret in local dev if unset.
 */
function getSecret(envVar, byteLength = 32) {
  const value = process.env[envVar];
  if (value && value.trim().length > 0) {
    return value;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`[Security] Missing required environment variable: ${envVar}`);
  }
  if (!ephemeralDevSecrets[envVar]) {
    ephemeralDevSecrets[envVar] = crypto.randomBytes(byteLength).toString('hex').slice(0, byteLength);
  }
  return ephemeralDevSecrets[envVar];
}

module.exports = { getSecret };
