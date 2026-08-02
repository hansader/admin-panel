const express = require('express');
const router = express.Router();
const extraSubCategoryController = require('../controllers/extraSubCategoryController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { extraSubCategoryUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

router.get(
  '/api/extra-sub-categories-by-subcategory/:subCategoryId',
  ensureAuthenticated,
  extraSubCategoryController.getBySubCategory
);

router.use(ensureAuthenticated, authorize('superadmin', 'admin'));

router.get('/extra-sub-categories', extraSubCategoryController.list);
router.get('/extra-sub-categories/add', extraSubCategoryController.addForm);
router.post(
  '/extra-sub-categories/add',
  handleUpload(extraSubCategoryUpload.single('image')),
  extraSubCategoryController.create
);
router.get('/extra-sub-categories/edit/:id', extraSubCategoryController.editForm);
router.put(
  '/extra-sub-categories/edit/:id',
  handleUpload(extraSubCategoryUpload.single('image')),
  extraSubCategoryController.update
);
router.delete('/extra-sub-categories/:id', extraSubCategoryController.remove);
router.patch('/extra-sub-categories/:id/status', extraSubCategoryController.toggleStatus);

module.exports = router;
