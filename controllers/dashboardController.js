const Admin = require('../models/Admin');
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const ExtraSubCategory = require('../models/ExtraSubCategory');
const Product = require('../models/Product');

exports.index = async (req, res) => {
  try {
    const [
      totalAdmins,
      totalCategories,
      totalSubCategories,
      totalExtraSubCategories,
      totalProducts,
      recentProducts,
      recentAdmins,
    ] = await Promise.all([
      Admin.countDocuments(),
      Category.countDocuments(),
      SubCategory.countDocuments(),
      ExtraSubCategory.countDocuments(),
      Product.countDocuments(),
      Product.find().populate('category', 'name').sort({ createdAt: -1 }).limit(5),
      Admin.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.render('dashboard/index', {
      title: 'Dashboard',
      stats: {
        totalAdmins,
        totalCategories,
        totalSubCategories,
        totalExtraSubCategories,
        totalProducts,
      },
      recentProducts,
      recentAdmins,
    });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Unable to load dashboard data.');
    res.render('dashboard/index', {
      title: 'Dashboard',
      stats: {
        totalAdmins: 0,
        totalCategories: 0,
        totalSubCategories: 0,
        totalExtraSubCategories: 0,
        totalProducts: 0,
      },
      recentProducts: [],
      recentAdmins: [],
    });
  }
};
