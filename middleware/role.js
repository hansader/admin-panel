// Usage: authorize('superadmin', 'admin')
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      req.flash('error_msg', 'Please log in to continue.');
      return res.redirect('/login');
    }

    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    return res.status(403).render('errors/unauthorized', {
      title: 'Unauthorized',
      user: req.user,
    });
  };
}

module.exports = { authorize };
