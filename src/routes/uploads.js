const router = require('express').Router();
const multer = require('multer');
const { Image } = require('../models');
const { auth, validId } = require('../middleware');
const { HttpError, asyncHandler } = require('../utils/http');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });

/** Verify the real file signature – never trust the client-supplied mimetype. */
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.slice(0, 4).toString() === 'GIF8') return 'image/gif';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  return null;
}

router.post(
  '/',
  auth,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Choose an image to upload');
    const type = sniff(req.file.buffer);
    if (!type) throw new HttpError(400, 'Only JPEG, PNG, GIF or WebP images are allowed');
    const img = await Image.create({ data: req.file.buffer, contentType: type, size: req.file.size, owner: req.user._id });
    res.status(201).json({ url: `/api/uploads/${img._id}` });
  })
);

router.get(
  '/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const img = await Image.findById(req.params.id);
    if (!img) throw new HttpError(404, 'Image not found');
    res.set({
      'Content-Type': img.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
    });
    res.send(img.data);
  })
);

module.exports = router;
