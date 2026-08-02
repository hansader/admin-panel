const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { categoryUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

router.use(ensureAuthenticated, authorize('superadmin', 'admin', 'manager'));

router.get('/categories', categoryController.list);
router.get('/categories/add', categoryController.addForm);
router.post('/categories/add', handleUpload(categoryUpload.single('image')), categoryController.create);
router.get('/categories/view/:id', categoryController.view);
router.get('/categories/edit/:id', categoryController.editForm);
router.put('/categories/edit/:id', handleUpload(categoryUpload.single('image')), categoryController.update);
router.delete('/categories/:id', categoryController.remove);
router.patch('/categories/:id/status', categoryController.toggleStatus);

module.exports = router;
