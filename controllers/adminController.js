const bcrypt = require('bcrypt');
const Admin = require('../models/Admin');
const { getPagination, buildPageMeta, deleteFileIfExists } = require('../utils/helpers');

// GET /admins
exports.list = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const search = (req.query.search || '').trim();

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const [admins, totalItems] = await Promise.all([
      Admin.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Admin.countDocuments(filter),
    ]);

    res.render('admin/list', {
      title: 'Manage Admins',
      admins,
      search,
      pageMeta: buildPageMeta(totalItems, page, limit),
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load admins.');
    res.redirect('/dashboard');
  }
};

// GET /admins/add
exports.addForm = (req, res) => {
  res.render('admin/form', { title: 'Add Admin', admin: null });
};

// POST /admins/add
exports.create = async (req, res) => {
  try {
    const { name, email, password, phone, role, status } = req.body;

    const existing = await Admin.findOne({ email: email.toLowerCase() });
    if (existing) {
      req.flash('error_msg', 'An admin with this email already exists.');
      return res.redirect('/admins/add');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role,
      status: status || 'active',
      profileImage: req.file ? `/uploads/profiles/${req.file.filename}` : '',
      createdBy: req.user._id,
    });

    req.flash('success_msg', 'Admin created successfully.');
    res.redirect('/admins');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to create admin.');
    res.redirect('/admins/add');
  }
};

// GET /admins/edit/:id
exports.editForm = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      req.flash('error_msg', 'Admin not found.');
      return res.redirect('/admins');
    }
    res.render('admin/form', { title: 'Edit Admin', admin });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load admin.');
    res.redirect('/admins');
  }
};

// PUT /admins/edit/:id
exports.update = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      req.flash('error_msg', 'Admin not found.');
      return res.redirect('/admins');
    }

    const { name, email, phone, role, status, password } = req.body;

    admin.name = name;
    admin.email = email.toLowerCase();
    admin.phone = phone;
    admin.role = role;
    admin.status = status;

    if (password && password.trim()) {
      admin.password = await bcrypt.hash(password, 10);
    }

    if (req.file) {
      deleteFileIfExists(admin.profileImage);
      admin.profileImage = `/uploads/profiles/${req.file.filename}`;
    }

    await admin.save();

    req.flash('success_msg', 'Admin updated successfully.');
    res.redirect('/admins');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update admin.');
    res.redirect(`/admins/edit/${req.params.id}`);
  }
};

// DELETE /admins/:id
exports.remove = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      req.flash('error_msg', 'Admin not found.');
      return res.redirect('/admins');
    }

    if (String(admin._id) === String(req.user._id)) {
      req.flash('error_msg', 'You cannot delete your own account.');
      return res.redirect('/admins');
    }

    deleteFileIfExists(admin.profileImage);
    await Admin.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Admin deleted successfully.');
    res.redirect('/admins');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete admin.');
    res.redirect('/admins');
  }
};

// PATCH /admins/:id/status
exports.toggleStatus = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      req.flash('error_msg', 'Admin not found.');
      return res.redirect('/admins');
    }
    admin.status = admin.status === 'active' ? 'inactive' : 'active';
    await admin.save();
    req.flash('success_msg', `Admin marked as ${admin.status}.`);
    res.redirect('/admins');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update status.');
    res.redirect('/admins');
  }
};

// GET /admins/view/:id
exports.view = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      req.flash('error_msg', 'Admin not found.');
      return res.redirect('/admins');
    }
    res.render('admin/view', { title: 'View Admin', admin });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load admin.');
    res.redirect('/admins');
  }
};
