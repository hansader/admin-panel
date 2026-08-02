# E-Commerce Admin Panel

A complete, production-ready E-Commerce Admin Panel built with Node.js, Express, MongoDB (Mongoose), and EJS — using the existing "Purple Admin" Bootstrap template design (unchanged).

## Tech Stack
Node.js, Express.js, MongoDB + Mongoose, EJS, Multer, Passport.js (Local Strategy), Express Session, Cookie Parser, bcrypt, Connect Flash, Nodemailer, OTP Generator, Express Validator, Method Override, Dotenv.

## Features
- Register / Login / Logout with Passport Local Strategy + bcrypt
- Forgot Password -> Email OTP -> Verify OTP -> Reset Password
- Change Password (old != new, strong password rules, show/hide toggle)
- "Remember Me" login via secure cookie
- Session-based auth with protected routes
- Role-Based Access Control: Super Admin (full access), Admin (dashboard, categories, sub categories, extra sub categories, products, profile), Manager (categories, products), Employee (products only)
- Dashboard with live stats: Total Admins, Categories, Sub Categories, Extra Sub Categories, Products, Recent Products, Recent Admin Activity (dashboard visual design preserved as-is)
- Full CRUD (Add/View/Edit/Delete, search, pagination, status toggle) for: Admins, Categories, Sub Categories, Extra Sub Categories
- Products module: multiple image upload, category -> sub category -> extra sub category dependent dropdowns, search, filter, sort, pagination, status toggle, add/remove images
- Profile module: view/edit profile, upload profile picture, change password

## Setup

1. Install dependencies:
   npm install

2. Copy .env.example to .env and fill in your values:
   cp .env.example .env
   - MONGO_URI: your MongoDB connection string (local or Atlas)
   - SESSION_SECRET: any long random string
   - SMTP_*: SMTP credentials used to send OTP emails (e.g. a Gmail App Password)
   - SUPER_ADMIN_*: credentials for the first Super Admin account, auto-created on first run if the admins collection is empty

3. Start MongoDB (locally or via Atlas), then run the app:
   npm run dev   (nodemon, auto-restarts on file changes)
   or
   npm start

4. Visit http://localhost:8000. On first run, log in with the Super Admin credentials printed in the console (from your .env), then create additional Admins from Manage Admins.

## Folder Structure
project
├── config          config, passport, multer, mailer
├── controllers      route handlers (MVC "C")
├── middleware        auth, role, validator, upload
├── models            Mongoose schemas
├── routes            Express routers
├── views              EJS templates (partials/, dashboard/, auth/, admin/, category/, ...)
├── public             static assets + uploaded images
├── utils              otp, mail, helpers
├── .env               your local environment config (not committed)
├── app.js             Express app configuration
└── server.js          entry point (connects DB, seeds Super Admin, starts server)

## Notes
- Uploaded images are stored under public/uploads/<module>/ and served statically.
- OTP codes expire automatically (MongoDB TTL index) after OTP_EXPIRY_MINUTES (default 10).
- The dashboard's visual design/layout from the original template was intentionally left unchanged - only the data behind it is now live.
