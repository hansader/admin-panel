const Admin = require('../models/Admin');
const bcrypt = require('bcrypt');

// Ensure the user is authenticated (via session). Falls back to "remember me" cookie.
async function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }

  // Try remember-me cookie based auto-login
  const token = req.cookies && req.cookies.remember_token;
  if (token) {
    try {
      const [adminId, tokenValue] = Buffer.from(token, 'base64').toString('utf-8').split(':');
      const admin = await Admin.findById(adminId);
      if (admin && admin.rememberToken && admin.rememberToken === tokenValue && admin.status === 'active') {
        return req.login(admin, (err) => {
          if (err) return next();
          return next();
        });
      }
    } catch (e) {
      // ignore malformed cookie
    }
  }

  req.flash('error_msg', 'Please log in to access this page.');
  return res.redirect('/login');
}

// Redirect logged-in admins away from guest-only pages (login/register)
function ensureGuest(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return res.redirect('/dashboard');
  }
  next();
}

module.exports = { ensureAuthenticated, ensureGuest };
