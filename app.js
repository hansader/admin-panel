const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');

require('./config/passport')();

const app = express();

// ---------- View Engine ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------- Core Middleware ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(methodOverride('_method'));

// ---------- Session ----------
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: Number(process.env.COOKIE_MAX_AGE) || 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  })
);

// ---------- Passport ----------
app.use(passport.initialize());
app.use(passport.session());

// ---------- Flash Messages ----------
app.use(flash());

// ---------- Global Locals (available to every EJS view) ----------
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.old_input = req.flash('old_input')[0] || {};
  res.locals.currentUser = req.user || null;
  res.locals.currentPath = req.path;
  next();
});

// ---------- Routes ----------
app.get('/', (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return res.redirect('/dashboard');
  }
  return res.redirect('/login');
});

app.use(require('./routes/authRoutes'));
app.use(require('./routes/dashboardRoutes'));
app.use(require('./routes/adminRoutes'));
app.use(require('./routes/categoryRoutes'));
app.use(require('./routes/subCategoryRoutes'));
app.use(require('./routes/extraSubCategoryRoutes'));
app.use(require('./routes/productRoutes'));
app.use(require('./routes/profileRoutes'));

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).render('errors/404', { title: 'Page Not Found' });
});

// ---------- Global Error Handler ----------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('errors/500', { title: 'Server Error', error: err });
});

module.exports = app;
