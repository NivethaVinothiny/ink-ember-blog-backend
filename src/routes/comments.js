const router = require('express').Router();
const { Comment } = require('../models');
const { auth, validId } = require('../middleware');
const { HttpError, asyncHandler } = require('../utils/http');

/** Authors can delete their own comment; admins can moderate any. */
router.delete(
  '/:id',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const c = await Comment.findById(req.params.id);
    if (!c) throw new HttpError(404, 'Comment not found');
    if (String(c.author) !== String(req.user._id) && req.user.role !== 'admin') throw new HttpError(403, 'You cannot delete this comment');
    await c.deleteOne();
    res.json({ message: 'Comment deleted' });
  })
);

module.exports = router;
