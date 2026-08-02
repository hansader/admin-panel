const multer = require('multer');
const path = require('path');
const fs = require('fs');

const allowedTypes = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];

function makeStorage(folder) {
  const uploadPath = path.join(__dirname, '..', 'public', 'uploads', folder);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  });
}

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedTypes.includes(ext)) {
    return cb(new Error('Only image files (png, jpg, jpeg, webp, gif) are allowed'));
  }
  cb(null, true);
}

function buildUploader(folder) {
  return multer({
    storage: makeStorage(folder),
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  });
}

module.exports = {
  profileUpload: buildUploader('profiles'),
  categoryUpload: buildUploader('category'),
  subCategoryUpload: buildUploader('subcategory'),
  extraSubCategoryUpload: buildUploader('extrasubcategory'),
  productUpload: buildUploader('products'),
};
