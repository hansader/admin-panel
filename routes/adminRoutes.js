const express = require('express');
const router = express.Router();
const methodOverride = require('method-override');
const adminController = require('../controllers/adminController');
const { ensureAuthenticated } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { profileUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

router.use(ensureAuthenticated, authorize('superadmin'));

router.get('/admins', adminController.list);
router.get('/admins/add', adminController.addForm);
router.post('/admins/add', handleUpload(profileUpload.single('profileImage')), adminController.create);
router.get('/admins/view/:id', adminController.view);
router.get('/admins/edit/:id', adminController.editForm);
router.put('/admins/edit/:id', handleUpload(profileUpload.single('profileImage')), adminController.update);
router.delete('/admins/:id', adminController.remove);
router.patch('/admins/:id/status', adminController.toggleStatus);

module.exports = router;
