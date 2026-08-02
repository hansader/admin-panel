const fs = require('fs');
const path = require('path');

// Strong password: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=]).{8,}$/;

function getPagination(query, defaultLimit = 10) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.max(parseInt(query.limit, 10) || defaultLimit, 1);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildPageMeta(totalItems, page, limit) {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}

function deleteFileIfExists(relativePath) {
  if (!relativePath) return;
  const fullPath = path.join(__dirname, '..', 'public', relativePath.replace(/^\/+/, ''));
  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('File delete error:', err.message);
    }
  });
}

module.exports = {
  STRONG_PASSWORD_REGEX,
  getPagination,
  buildPageMeta,
  deleteFileIfExists,
};
