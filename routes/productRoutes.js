const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { productUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

router.use(ensureAuthenticated, authorize('superadmin', 'admin', 'manager', 'employee'));

router.get('/products', productController.list);
router.get('/products/add', productController.addForm);
router.post('/products/add', handleUpload(productUpload.array('images', 6)), productController.create);
router.get('/products/view/:id', productController.view);
router.get('/products/edit/:id', productController.editForm);
router.put('/products/edit/:id', handleUpload(productUpload.array('images', 6)), productController.update);
router.delete('/products/:id', productController.remove);
router.patch('/products/:id/status', productController.toggleStatus);

module.exports = router;
