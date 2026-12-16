const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// Deletes a previously stored photo given its public path (e.g. /uploads/abc.png)
const removePhoto = (publicPath) => {
  if (!publicPath || !publicPath.startsWith('/uploads/')) return;
  const file = path.join(UPLOAD_DIR, path.basename(publicPath));
  fs.unlink(file, () => {});
};

module.exports = { UPLOAD_DIR, removePhoto };
