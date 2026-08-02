const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const { getPagination, buildPageMeta, deleteFileIfExists } = require('../utils/helpers');

// GET /categories
exports.list = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const search = (req.query.search || '').trim();
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

    const [categories, totalItems] = await Promise.all([
      Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Category.countDocuments(filter),
    ]);

    res.render('category/list', {
      title: 'Manage Categories',
      categories,
      search,
      pageMeta: buildPageMeta(totalItems, page, limit),
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load categories.');
    res.redirect('/dashboard');
  }
};

// GET /categories/add
exports.addForm = (req, res) => {
  res.render('category/form', { title: 'Add Category', category: null });
};

// POST /categories/add
exports.create = async (req, res) => {
  try {
    const { name, description, status } = req.body;
    await Category.create({
      name,
      description,
      status: status || 'active',
      image: req.file ? `/uploads/category/${req.file.filename}` : '',
      createdBy: req.user._id,
    });
    req.flash('success_msg', 'Category created successfully.');
    res.redirect('/categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to create category.');
    res.redirect('/categories/add');
  }
};

// GET /categories/edit/:id
exports.editForm = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      req.flash('error_msg', 'Category not found.');
      return res.redirect('/categories');
    }
    res.render('category/form', { title: 'Edit Category', category });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load category.');
    res.redirect('/categories');
  }
};

// PUT /categories/edit/:id
exports.update = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      req.flash('error_msg', 'Category not found.');
      return res.redirect('/categories');
    }

    const { name, description, status } = req.body;
    category.name = name;
    category.description = description;
    category.status = status;

    if (req.file) {
      deleteFileIfExists(category.image);
      category.image = `/uploads/category/${req.file.filename}`;
    }

    await category.save();
    req.flash('success_msg', 'Category updated successfully.');
    res.redirect('/categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update category.');
    res.redirect(`/categories/edit/${req.params.id}`);
  }
};

// DELETE /categories/:id
exports.remove = async (req, res) => {
  try {
    const inUse = await SubCategory.exists({ category: req.params.id });
    if (inUse) {
      req.flash('error_msg', 'Cannot delete category: sub categories exist under it.');
      return res.redirect('/categories');
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      req.flash('error_msg', 'Category not found.');
      return res.redirect('/categories');
    }

    deleteFileIfExists(category.image);
    await Category.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Category deleted successfully.');
    res.redirect('/categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete category.');
    res.redirect('/categories');
  }
};

// PATCH /categories/:id/status
exports.toggleStatus = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      req.flash('error_msg', 'Category not found.');
      return res.redirect('/categories');
    }
    category.status = category.status === 'active' ? 'inactive' : 'active';
    await category.save();
    req.flash('success_msg', `Category marked as ${category.status}.`);
    res.redirect('/categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update status.');
    res.redirect('/categories');
  }
};

// GET /categories/view/:id
exports.view = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      req.flash('error_msg', 'Category not found.');
      return res.redirect('/categories');
    }
    res.render('category/view', { title: 'View Category', category });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load category.');
    res.redirect('/categories');
  }
};

// Utility for other controllers: dropdown list of active categories
exports.getActiveCategories = () => Category.find({ status: 'active' }).sort({ name: 1 });
