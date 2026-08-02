const multer = require('multer');

// Wraps a multer middleware (e.g. productUpload.array('images', 5)) so that
// file-size/type errors are caught and shown as flash messages instead of crashing.
function handleUpload(multerMiddleware) {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        req.flash('error_msg', `Upload error: ${err.message}`);
        return res.redirect('back');
      } else if (err) {
        req.flash('error_msg', err.message || 'File upload failed.');
        return res.redirect('back');
      }
      next();
    });
  };
}

module.exports = { handleUpload };
