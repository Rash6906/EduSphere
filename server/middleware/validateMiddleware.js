const fs = require('fs');
const { validationResult } = require('express-validator');

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // Do not keep an uploaded file when the rest of the form is invalid
  if (req.file) fs.unlink(req.file.path, () => {});

  const errors = {};
  result.array().forEach((e) => {
    if (!errors[e.path]) errors[e.path] = e.msg;
  });
  return res.status(422).json({ success: false, message: 'Please correct the highlighted fields', errors });
};
