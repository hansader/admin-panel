const express = require('express');
const router = express.Router();
const subCategoryController = require('../controllers/subCategoryController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { subCategoryUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

// AJAX endpoint used by dependent dropdowns (accessible to any authenticated admin)
router.get(
  '/api/sub-categories-by-category/:categoryId',
  ensureAuthenticated,
  subCategoryController.getByCategory
);

router.use(ensureAuthenticated, authorize('superadmin', 'admin'));

router.get('/sub-categories', subCategoryController.list);
router.get('/sub-categories/add', subCategoryController.addForm);
router.post('/sub-categories/add', handleUpload(subCategoryUpload.single('image')), subCategoryController.create);
router.get('/sub-categories/edit/:id', subCategoryController.editForm);
router.put('/sub-categories/edit/:id', handleUpload(subCategoryUpload.single('image')), subCategoryController.update);
router.delete('/sub-categories/:id', subCategoryController.remove);
router.patch('/sub-categories/:id/status', subCategoryController.toggleStatus);

module.exports = router;
