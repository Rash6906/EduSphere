const crypto = require('crypto');
const fs = require('fs');
const multer = require('multer');
const { UPLOAD_DIR } = require('./files');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // Random file name + extension derived from the verified mimetype (never from the user's file name)
  filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXT[file.mimetype]),
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!EXT[file.mimetype]) {
      const err = new Error('Profile photo must be a JPG, PNG or WEBP image');
      err.status = 422;
      err.field = 'profile_photo';
      return cb(err);
    }
    cb(null, true);
  },
});

module.exports = upload;
