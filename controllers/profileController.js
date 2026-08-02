const Admin = require('../models/Admin');
const { deleteFileIfExists } = require('../utils/helpers');

// GET /profile
exports.view = async (req, res) => {
  const admin = await Admin.findById(req.user._id);
  res.render('profile/view', { title: 'My Profile', admin });
};

// GET /profile/edit
exports.editForm = async (req, res) => {
  const admin = await Admin.findById(req.user._id);
  res.render('profile/edit', { title: 'Edit Profile', admin });
};

// PUT /profile/edit
exports.update = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user._id);
    const { name, phone } = req.body;

    admin.name = name;
    admin.phone = phone;

    if (req.file) {
      deleteFileIfExists(admin.profileImage);
      admin.profileImage = `/uploads/profiles/${req.file.filename}`;
    }

    await admin.save();
    req.flash('success_msg', 'Profile updated successfully.');
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update profile.');
    res.redirect('/profile/edit');
  }
};
