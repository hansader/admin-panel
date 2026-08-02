const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const Admin = require('../models/Admin');

module.exports = function () {
  passport.use(
    new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
      try {
        const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

        if (!admin) {
          return done(null, false, { message: 'No account found with that email address.' });
        }

        if (admin.status !== 'active') {
          return done(null, false, { message: 'Your account is inactive. Please contact the Super Admin.' });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }

        return done(null, admin);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((admin, done) => {
    done(null, admin.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const admin = await Admin.findById(id);
      done(null, admin);
    } catch (err) {
      done(err, null);
    }
  });
};
