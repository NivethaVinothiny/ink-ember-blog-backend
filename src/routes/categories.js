const router = require('express').Router();
const { Category, Article } = require('../models');
const { auth, requireAdmin, validId } = require('../middleware');
const { HttpError, asyncHandler } = require('../utils/http');
const { validate, v } = require('../utils/validate');
const { cleanText } = require('../utils/content');

/** Public list with published-article counts. */
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [cats, counts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Article.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', n: { $sum: 1 } } }]),
    ]);
    const map = new Map(counts.map((c) => [String(c._id), c.n]));
    res.json({ data: cats.map((c) => ({ ...c, articleCount: map.get(String(c._id)) || 0 })) });
  })
);

router.post(
  '/',
  auth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    validate(req.body || {}, { name: v.text('Name', 2, 40), description: v.optionalText('Description', 200) });
    const cat = await Category.create({ name: cleanText(req.body.name), description: cleanText(req.body.description) });
    res.status(201).json({ data: cat });
  })
);

router.put(
  '/:id',
  auth,
  requireAdmin,
  validId(),
  asyncHandler(async (req, res) => {
    const cat = await Category.findById(req.params.id);
    if (!cat) throw new HttpError(404, 'Category not found');
    validate(req.body || {}, { name: v.text('Name', 2, 40), description: v.optionalText('Description', 200) });
    cat.name = cleanText(req.body.name);
    cat.description = cleanText(req.body.description);
    await cat.save();
    res.json({ data: cat });
  })
);

router.delete(
  '/:id',
  auth,
  requireAdmin,
  validId(),
  asyncHandler(async (req, res) => {
    const cat = await Category.findById(req.params.id);
    if (!cat) throw new HttpError(404, 'Category not found');
    const used = await Article.countDocuments({ category: cat._id });
    if (used) throw new HttpError(409, `Cannot delete: ${used} article(s) still use this category`);
    await cat.deleteOne();
    res.json({ message: 'Category deleted' });
  })
);

module.exports = router;
