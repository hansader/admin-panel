const ExtraSubCategory = require('../models/ExtraSubCategory');
const Product = require('../models/Product');
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const { getPagination, buildPageMeta, deleteFileIfExists } = require('../utils/helpers');

// GET /extra-sub-categories
exports.list = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const search = (req.query.search || '').trim();
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

    const [extraSubCategories, totalItems, categories] = await Promise.all([
      ExtraSubCategory.find(filter)
        .populate('category', 'name')
        .populate('subCategory', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ExtraSubCategory.countDocuments(filter),
      Category.find({ status: 'active' }).sort({ name: 1 }),
    ]);

    res.render('extrasubcategory/list', {
      title: 'Manage Extra Sub Categories',
      extraSubCategories,
      categories,
      search,
      pageMeta: buildPageMeta(totalItems, page, limit),
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load extra sub categories.');
    res.redirect('/dashboard');
  }
};

// GET /extra-sub-categories/add
exports.addForm = async (req, res) => {
  const categories = await Category.find({ status: 'active' }).sort({ name: 1 });
  res.render('extrasubcategory/form', { title: 'Add Extra Sub Category', extraSubCategory: null, categories, subCategories: [] });
};

// POST /extra-sub-categories/add
exports.create = async (req, res) => {
  try {
    const { category, subCategory, name, description, status } = req.body;
    await ExtraSubCategory.create({
      category,
      subCategory,
      name,
      description,
      status: status || 'active',
      image: req.file ? `/uploads/extrasubcategory/${req.file.filename}` : '',
      createdBy: req.user._id,
    });
    req.flash('success_msg', 'Extra sub category created successfully.');
    res.redirect('/extra-sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to create extra sub category.');
    res.redirect('/extra-sub-categories/add');
  }
};

// GET /extra-sub-categories/edit/:id
exports.editForm = async (req, res) => {
  try {
    const extraSubCategory = await ExtraSubCategory.findById(req.params.id);
    if (!extraSubCategory) {
      req.flash('error_msg', 'Extra sub category not found.');
      return res.redirect('/extra-sub-categories');
    }
    const [categories, subCategories] = await Promise.all([
      Category.find({ status: 'active' }).sort({ name: 1 }),
      SubCategory.find({ category: extraSubCategory.category, status: 'active' }).sort({ name: 1 }),
    ]);
    res.render('extrasubcategory/form', {
      title: 'Edit Extra Sub Category',
      extraSubCategory,
      categories,
      subCategories,
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load extra sub category.');
    res.redirect('/extra-sub-categories');
  }
};

// PUT /extra-sub-categories/edit/:id
exports.update = async (req, res) => {
  try {
    const extraSubCategory = await ExtraSubCategory.findById(req.params.id);
    if (!extraSubCategory) {
      req.flash('error_msg', 'Extra sub category not found.');
      return res.redirect('/extra-sub-categories');
    }

    const { category, subCategory, name, description, status } = req.body;
    extraSubCategory.category = category;
    extraSubCategory.subCategory = subCategory;
    extraSubCategory.name = name;
    extraSubCategory.description = description;
    extraSubCategory.status = status;

    if (req.file) {
      deleteFileIfExists(extraSubCategory.image);
      extraSubCategory.image = `/uploads/extrasubcategory/${req.file.filename}`;
    }

    await extraSubCategory.save();
    req.flash('success_msg', 'Extra sub category updated successfully.');
    res.redirect('/extra-sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update extra sub category.');
    res.redirect(`/extra-sub-categories/edit/${req.params.id}`);
  }
};

// DELETE /extra-sub-categories/:id
exports.remove = async (req, res) => {
  try {
    const inUse = await Product.exists({ extraSubCategory: req.params.id });
    if (inUse) {
      req.flash('error_msg', 'Cannot delete: products exist under this extra sub category.');
      return res.redirect('/extra-sub-categories');
    }

    const extraSubCategory = await ExtraSubCategory.findById(req.params.id);
    if (!extraSubCategory) {
      req.flash('error_msg', 'Extra sub category not found.');
      return res.redirect('/extra-sub-categories');
    }

    deleteFileIfExists(extraSubCategory.image);
    await ExtraSubCategory.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Extra sub category deleted successfully.');
    res.redirect('/extra-sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete extra sub category.');
    res.redirect('/extra-sub-categories');
  }
};

// PATCH /extra-sub-categories/:id/status
exports.toggleStatus = async (req, res) => {
  try {
    const extraSubCategory = await ExtraSubCategory.findById(req.params.id);
    if (!extraSubCategory) {
      req.flash('error_msg', 'Extra sub category not found.');
      return res.redirect('/extra-sub-categories');
    }
    extraSubCategory.status = extraSubCategory.status === 'active' ? 'inactive' : 'active';
    await extraSubCategory.save();
    req.flash('success_msg', `Extra sub category marked as ${extraSubCategory.status}.`);
    res.redirect('/extra-sub-categories');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update status.');
    res.redirect('/extra-sub-categories');
  }
};

// GET /api/extra-sub-categories-by-subcategory/:subCategoryId
exports.getBySubCategory = async (req, res) => {
  try {
    const { SubCategory: sc } = req.params;
    const extraSubCategories = await ExtraSubCategory.find({
      subCategory: req.params.subCategoryId,
      status: 'active',
    }).sort({ name: 1 });
    res.json({ success: true, extraSubCategories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Unable to load extra sub categories.' });
  }
};
