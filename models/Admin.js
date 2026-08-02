const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true, default: '' },
    role: {
      type: String,
      enum: ['superadmin', 'admin', 'manager', 'employee'],
      default: 'employee',
    },
    profileImage: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    rememberToken: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
