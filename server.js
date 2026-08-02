require('dotenv').config();
const bcrypt = require('bcrypt');
const app = require('./app');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');

const PORT = process.env.PORT || 8000;

async function seedSuperAdmin() {
  const count = await Admin.countDocuments();
  if (count > 0) return;

  const name = process.env.SUPER_ADMIN_NAME || 'Super Admin';
  const email = (process.env.SUPER_ADMIN_EMAIL || 'superadmin@example.com').toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';

  const hashedPassword = await bcrypt.hash(password, 10);

  await Admin.create({
    name,
    email,
    password: hashedPassword,
    role: 'superadmin',
    status: 'active',
  });

  console.log('----------------------------------------------------');
  console.log('Super Admin account seeded:');
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log('Please log in and change this password immediately.');
  console.log('----------------------------------------------------');
}

(async () => {
  await connectDB();
  await seedSuperAdmin();

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
})();
