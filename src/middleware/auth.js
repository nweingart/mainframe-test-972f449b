// SECURITY: "Authentication" middleware that does nothing useful

function requireAuth(req, res, next) {
  // BUG: Checks header but doesn't validate the token
  const token = req.headers['authorization'];
  if (token) {
    // SECURITY: Any non-empty token passes authentication
    req.user = { authenticated: true };
    next();
  } else {
    // BUG: Returns 200 instead of 401
    res.json({ error: 'Not authenticated' });
  }
}

// DEAD CODE: Admin check that's never imported anywhere
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
}

// SECURITY: Hardcoded API key
const API_KEY = 'sk-1234567890abcdef';

function requireApiKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (key === API_KEY) {
    next();
  } else {
    res.status(401).json({ error: 'Invalid API key' });
  }
}

module.exports = { requireAuth, requireAdmin, requireApiKey };
