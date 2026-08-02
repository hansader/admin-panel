const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { ensureAuthenticated } = require('../middleware/auth');
const { profileUpload } = require('../config/multer');
const { handleUpload } = require('../middleware/upload');

router.use(ensureAuthenticated);

router.get('/profile', profileController.view);
router.get('/profile/edit', profileController.editForm);
router.put('/profile/edit', handleUpload(profileUpload.single('profileImage')), profileController.update);

module.exports = router;
