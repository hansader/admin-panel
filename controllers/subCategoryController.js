const SubCategory = require('../models/SubCategory');
const ExtraSubCategory = require('../models/ExtraSubCategory');
const Category = require('../models/Category');
const { getPagination, buildPageMeta, deleteFileIfExists } = require('../utils/helpers');

// GET /sub-categories
exports.list = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const search = (req.query.search || '').trim();
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

    const [subCategories, totalItems, categories] = await Promise.all([
      SubCategory.find(filter).populate('category', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
      SubCategory.countDocuments(filter),
      Category.find({ status: 'active' }).sort({ name: 1 }),
    ]);

    res.render('subcategory/list', {
      title: 'Manage Sub Categories',
      subCategories,
      categories,
      search,
      pageMeta: buildPageMeta(totalItems, page, limit),
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load sub categories.');
    res.redirect('/dashboard');
  }
};

// GET /sub-categories/add
exports.addForm = async (req, res) => {
  const categories = await Category.find({ status: 'active' }).sort({ name: 1 });
  res.render('subcategory/form', { title: 'Add Sub Category', subCategory: null, categories });
};

// POST /sub-categories/add
exports.create = async (req, res) => {
  try {
    const { category, name, description, status } = req.body;
    await SubCategory.create({
      category,
      name,
      description,
      status: status || 'active',
      image: req.file ? `/uploads/subcategory/${req.file.filename}` : '',
      createdBy: req.user._id,
    });
    req.flash('success_msg', 'Sub category created successfully.');
    res.redirect('/sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to create sub category.');
    res.redirect('/sub-categories/add');
  }
};

// GET /sub-categories/edit/:id
exports.editForm = async (req, res) => {
  try {
    const [subCategory, categories] = await Promise.all([
      SubCategory.findById(req.params.id),
      Category.find({ status: 'active' }).sort({ name: 1 }),
    ]);
    if (!subCategory) {
      req.flash('error_msg', 'Sub category not found.');
      return res.redirect('/sub-categories');
    }
    res.render('subcategory/form', { title: 'Edit Sub Category', subCategory, categories });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load sub category.');
    res.redirect('/sub-categories');
  }
};

// PUT /sub-categories/edit/:id
exports.update = async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);
    if (!subCategory) {
      req.flash('error_msg', 'Sub category not found.');
      return res.redirect('/sub-categories');
    }

    const { category, name, description, status } = req.body;
    subCategory.category = category;
    subCategory.name = name;
    subCategory.description = description;
    subCategory.status = status;

    if (req.file) {
      deleteFileIfExists(subCategory.image);
      subCategory.image = `/uploads/subcategory/${req.file.filename}`;
    }

    await subCategory.save();
    req.flash('success_msg', 'Sub category updated successfully.');
    res.redirect('/sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update sub category.');
    res.redirect(`/sub-categories/edit/${req.params.id}`);
  }
};

// DELETE /sub-categories/:id
exports.remove = async (req, res) => {
  try {
    const inUse = await ExtraSubCategory.exists({ subCategory: req.params.id });
    if (inUse) {
      req.flash('error_msg', 'Cannot delete sub category: extra sub categories exist under it.');
      return res.redirect('/sub-categories');
    }

    const subCategory = await SubCategory.findById(req.params.id);
    if (!subCategory) {
      req.flash('error_msg', 'Sub category not found.');
      return res.redirect('/sub-categories');
    }

    deleteFileIfExists(subCategory.image);
    await SubCategory.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Sub category deleted successfully.');
    res.redirect('/sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete sub category.');
    res.redirect('/sub-categories');
  }
};

// PATCH /sub-categories/:id/status
exports.toggleStatus = async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);
    if (!subCategory) {
      req.flash('error_msg', 'Sub category not found.');
      return res.redirect('/sub-categories');
    }
    subCategory.status = subCategory.status === 'active' ? 'inactive' : 'active';
    await subCategory.save();
    req.flash('success_msg', `Sub category marked as ${subCategory.status}.`);
    res.redirect('/sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update status.');
    res.redirect('/sub-categories');
  }
};

// GET /api/sub-categories-by-category/:categoryId (AJAX for dependent dropdowns)
exports.getByCategory = async (req, res) => {
  try {
    const subCategories = await SubCategory.find({ category: req.params.categoryId, status: 'active' }).sort({ name: 1 });
    res.json({ success: true, subCategories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load sub categories.' });
  }
};
