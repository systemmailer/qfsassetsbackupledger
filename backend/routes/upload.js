const express = require('express');
const router = express.Router();
const fileUpload = require('express-fileupload');
const filesPayloadExists = require('../middlewares/filesPayloadExists');
const fileExtLimiter = require('../middlewares/fileExtLimiter');
const filesSizeLimiter = require('../middlewares/filiesSizeLimiter');
const verifyJWT = require('../middlewares/verifyJwt');
const verifyRoles = require('../middlewares/verifyRoles');
const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

router.post('/', 
  verifyJWT,
  verifyRoles('Client'),
  fileUpload({ createParentPath: true }),
  filesPayloadExists,
  fileExtLimiter([".png", ".jpg", ".jpeg", ".webp", ".pdf"]),
  filesSizeLimiter,
  async (req, res) => {
    try {
      if (!req.files || !req.files.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const file = req.files.file;
      
      // For images, compress with sharp; for PDFs, upload directly
      let uploadBuffer = file.data;
      
      if (file.mimetype.startsWith('image/')) {
        uploadBuffer = await sharp(file.data)
          .resize({
            width: 1200,
            height: 1200,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 85, nearLossless: true })
          .toBuffer();
      }

      // Upload to Cloudinary
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "kyc",
            resource_type: file.mimetype.startsWith('image/') ? 'image' : 'raw'
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(uploadBuffer);
      });

      res.json({ url: result.secure_url });
    } catch (error) {
      res.status(500).json({ error: 'Upload failed: ' + error.message });
    }
  }
);

// Admin image upload (store products, etc.)
router.post('/admin',
  verifyJWT,
  verifyRoles('Admin'),
  fileUpload({ createParentPath: true }),
  filesPayloadExists,
  fileExtLimiter([".png", ".jpg", ".jpeg", ".webp"]),
  filesSizeLimiter,
  async (req, res) => {
    try {
      if (!req.files || !req.files.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }
      const file = req.files.file;
      const uploadBuffer = await sharp(file.data)
        .resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'store' },
          (error, result) => { if (error) reject(error); else resolve(result); }
        ).end(uploadBuffer);
      });
      res.json({ url: result.secure_url });
    } catch (error) {
      res.status(500).json({ error: 'Upload failed: ' + error.message });
    }
  }
);

module.exports = router;