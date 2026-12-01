const path = require("path")

const ALLOWED_MIMETYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const fileExtLimiter = (allowedExtArray) => {
  return (req, res, next) => {
    const files = req.files;

    const fileExtensions = [];
    const fileMimeTypes = [];
    Object.keys(files).forEach((key) => {
      fileExtensions.push(path.extname(files[key].name).toLowerCase());
      fileMimeTypes.push(files[key].mimetype);
    });

    const extAllowed = fileExtensions.every((ext) => allowedExtArray.includes(ext));
    const mimeAllowed = fileMimeTypes.every((mime) => ALLOWED_MIMETYPES.includes(mime));

    if (!extAllowed || !mimeAllowed) {
      return res.status(422).json({
        status: 'error',
        message: `Upload failed. Only ${allowedExtArray.join(', ')} image files allowed.`,
      });
    }

    next();
  };
};

module.exports = fileExtLimiter