const Product = require('../models/Product');
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const ExtraSubCategory = require('../models/ExtraSubCategory');
const { getPagination, buildPageMeta, deleteFileIfExists } = require('../utils/helpers');

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_low: { price: 1 },
  price_high: { price: -1 },
  name_az: { name: 1 },
  name_za: { name: -1 },
  stock_low: { stock: 1 },
};

// GET /products
exports.list = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const search = (req.query.search || '').trim();
    const categoryFilter = req.query.category || '';
    const statusFilter = req.query.status || '';
    const sortKey = SORT_OPTIONS[req.query.sort] ? req.query.sort : 'newest';

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }
    if (categoryFilter) filter.category = categoryFilter;
    if (statusFilter) filter.status = statusFilter;

    const [products, totalItems, categories] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name')
        .populate('subCategory', 'name')
        .populate('extraSubCategory', 'name')
        .sort(SORT_OPTIONS[sortKey])
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
      Category.find({ status: 'active' }).sort({ name: 1 }),
    ]);

    res.render('product/list', {
      title: 'Manage Products',
      products,
      categories,
      search,
      categoryFilter,
      statusFilter,
      sortKey,
      pageMeta: buildPageMeta(totalItems, page, limit),
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load products.');
    res.redirect('/dashboard');
  }
};

// GET /products/add
exports.addForm = async (req, res) => {
  const categories = await Category.find({ status: 'active' }).sort({ name: 1 });
  res.render('product/form', {
    title: 'Add Product',
    product: null,
    categories,
    subCategories: [],
    extraSubCategories: [],
  });
};

// POST /products/add
exports.create = async (req, res) => {
  try {
    const { category, subCategory, extraSubCategory, name, brand, price, discount, stock, sku, description, status } =
      req.body;

    const existingSku = await Product.findOne({ sku: sku.trim() });
    if (existingSku) {
      req.flash('error_msg', 'A product with this SKU already exists.');
      return res.redirect('/products/add');
    }

    const images = (req.files || []).map((f) => `/uploads/products/${f.filename}`);

    await Product.create({
      category,
      subCategory: subCategory || null,
      extraSubCategory: extraSubCategory || null,
      name,
      brand,
      price,
      discount: discount || 0,
      stock,
      sku: sku.trim(),
      description,
      images,
      status: status || 'active',
      createdBy: req.user._id,
    });

    req.flash('success_msg', 'Product created successfully.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to create product.');
    res.redirect('/products/add');
  }
};

// GET /products/edit/:id
exports.editForm = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error_msg', 'Product not found.');
      return res.redirect('/products');
    }
    const [categories, subCategories, extraSubCategories] = await Promise.all([
      Category.find({ status: 'active' }).sort({ name: 1 }),
      SubCategory.find({ category: product.category, status: 'active' }).sort({ name: 1 }),
      ExtraSubCategory.find({ subCategory: product.subCategory, status: 'active' }).sort({ name: 1 }),
    ]);
    res.render('product/form', { title: 'Edit Product', product, categories, subCategories, extraSubCategories });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load product.');
    res.redirect('/products');
  }
};

// PUT /products/edit/:id
exports.update = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error_msg', 'Product not found.');
      return res.redirect('/products');
    }

    const { category, subCategory, extraSubCategory, name, brand, price, discount, stock, sku, description, status } =
      req.body;

    if (sku.trim() !== product.sku) {
      const existingSku = await Product.findOne({ sku: sku.trim(), _id: { $ne: product._id } });
      if (existingSku) {
        req.flash('error_msg', 'A product with this SKU already exists.');
        return res.redirect(`/products/edit/${product._id}`);
      }
    }

    product.category = category;
    product.subCategory = subCategory || null;
    product.extraSubCategory = extraSubCategory || null;
    product.name = name;
    product.brand = brand;
    product.price = price;
    product.discount = discount || 0;
    product.stock = stock;
    product.sku = sku.trim();
    product.description = description;
    product.status = status;

    // Remove images the user explicitly marked for deletion
    const imagesToRemove = [].concat(req.body.removeImages || []);
    if (imagesToRemove.length) {
      imagesToRemove.forEach((img) => deleteFileIfExists(img));
      product.images = product.images.filter((img) => !imagesToRemove.includes(img));
    }

    // Append any newly uploaded images
    const newImages = (req.files || []).map((f) => `/uploads/products/${f.filename}`);
    product.images = [...product.images, ...newImages];

    await product.save();

    req.flash('success_msg', 'Product updated successfully.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update product.');
    res.redirect(`/products/edit/${req.params.id}`);
  }
};

// DELETE /products/:id
exports.remove = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error_msg', 'Product not found.');
      return res.redirect('/products');
    }

    (product.images || []).forEach((img) => deleteFileIfExists(img));
    await Product.findByIdAndDelete(req.params.id);

    req.flash('success_msg', 'Product deleted successfully.');
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to delete product.');
    res.redirect('/products');
  }
};

// PATCH /products/:id/status
exports.toggleStatus = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash('error_msg', 'Product not found.');
      return res.redirect('/products');
    }
    product.status = product.status === 'active' ? 'inactive' : 'active';
    await product.save();
    req.flash('success_msg', `Product marked as ${product.status}.`);
    res.redirect('/products');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to update status.');
    res.redirect('/products');
  }
};

// GET /products/view/:id
exports.view = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('subCategory', 'name')
      .populate('extraSubCategory', 'name');
    if (!product) {
      req.flash('error_msg', 'Product not found.');
      return res.redirect('/products');
    }
    res.render('product/view', { title: 'View Product', product });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load product.');
    res.redirect('/products');
  }
};
