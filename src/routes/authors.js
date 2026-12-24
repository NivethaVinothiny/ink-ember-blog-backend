const router = require('express').Router();
const { User, Article } = require('../models');
const { validId } = require('../middleware');
const { HttpError, asyncHandler } = require('../utils/http');

router.get(
  '/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const u = await User.findOne({ _id: req.params.id, active: true }).select('name bio avatar createdAt');
    if (!u) throw new HttpError(404, 'Author not found');
    const articleCount = await Article.countDocuments({ author: u._id, status: 'published' });
    res.json({ data: { ...u.toJSON(), articleCount } });
  })
);

module.exports = router;
