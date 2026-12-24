const router = require('express').Router();
const { User, Article, Category, Comment, Message } = require('../models');
const { auth, requireAdmin, validId } = require('../middleware');
const { HttpError, asyncHandler, paginate, pageMeta, str, escapeRegex } = require('../utils/http');

router.use(auth, requireAdmin);

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const since = new Date();
    since.setMonth(since.getMonth() - 5, 1);
    since.setHours(0, 0, 0, 0);
    const [users, published, drafts, comments, categories, unread, recentUsers, topArticles, byCategory, monthly] = await Promise.all([
      User.countDocuments(),
      Article.countDocuments({ status: 'published' }),
      Article.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      Category.countDocuments(),
      Message.countDocuments({ read: false }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      Article.find({ status: 'published' }).sort({ views: -1 }).limit(5).select('title slug views likes').lean(),
      Article.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Article.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.y': 1, '_id.m': 1 } },
      ]),
    ]);
    const cats = await Category.find().select('name').lean();
    const nameOf = new Map(cats.map((c) => [String(c._id), c.name]));
    res.json({
      totals: { users, published, drafts, articles: published + drafts, comments, categories, unreadMessages: unread },
      recentUsers,
      topArticles: topArticles.map((a) => ({ _id: a._id, title: a.title, slug: a.slug, views: a.views, likes: (a.likes || []).length })),
      byCategory: byCategory.map((c) => ({ name: nameOf.get(String(c._id)) || 'Uncategorised', count: c.count })),
      monthly: monthly.map((m) => ({ year: m._id.y, month: m._id.m, count: m.count })),
    });
  })
);

/* ------------------------------------------------------------------- users */
router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query, 15);
    const filter = {};
    const q = str(req.query.q);
    if (q) {
      const rx = new RegExp(escapeRegex(q.slice(0, 80)), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit), User.countDocuments(filter)]);
    const counts = await Article.aggregate([{ $match: { author: { $in: users.map((u) => u._id) } } }, { $group: { _id: '$author', n: { $sum: 1 } } }]);
    const map = new Map(counts.map((c) => [String(c._id), c.n]));
    res.json({ data: users.map((u) => ({ ...u.toJSON(), articleCount: map.get(String(u._id)) || 0 })), pagination: pageMeta(page, limit, total) });
  })
);

router.patch(
  '/users/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'User not found');
    const { role, active } = req.body || {};
    if (String(user._id) === String(req.user._id)) throw new HttpError(400, 'You cannot change your own role or status');
    if (role !== undefined) {
      if (!['user', 'admin'].includes(role)) throw new HttpError(400, 'Invalid role');
      user.role = role;
    }
    if (active !== undefined) user.active = !!active;
    await user.save();
    res.json({ data: user });
  })
);

router.delete(
  '/users/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'User not found');
    if (String(user._id) === String(req.user._id)) throw new HttpError(400, 'You cannot delete your own account here');
    const owned = await Article.find({ author: user._id }).select('_id');
    const ids = owned.map((a) => a._id);
    await Promise.all([
      Comment.deleteMany({ $or: [{ author: user._id }, { article: { $in: ids } }] }),
      Article.deleteMany({ author: user._id }),
      Article.updateMany({ likes: user._id }, { $pull: { likes: user._id } }),
      User.updateMany({}, { $pull: { bookmarks: { $in: ids } } }),
      user.deleteOne(),
    ]);
    res.json({ message: 'User and their content deleted' });
  })
);

/* ---------------------------------------------------------------- articles */
router.get(
  '/articles',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query, 15);
    const filter = {};
    if (['draft', 'published'].includes(req.query.status)) filter.status = req.query.status;
    const q = str(req.query.q);
    if (q) filter.title = new RegExp(escapeRegex(q.slice(0, 80)), 'i');
    const [items, total] = await Promise.all([
      Article.find(filter).select('-content').populate('author', 'name email').populate('category', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Article.countDocuments(filter),
    ]);
    res.json({
      data: items.map((a) => {
        const o = a.toObject();
        o.likesCount = o.likes.length;
        delete o.likes;
        return o;
      }),
      pagination: pageMeta(page, limit, total),
    });
  })
);

router.patch(
  '/articles/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const a = await Article.findById(req.params.id);
    if (!a) throw new HttpError(404, 'Article not found');
    const { featured, status } = req.body || {};
    if (featured !== undefined) a.featured = !!featured;
    if (status !== undefined) {
      if (!['draft', 'published'].includes(status)) throw new HttpError(400, 'Invalid status');
      a.status = status;
      if (status === 'published' && !a.publishedAt) a.publishedAt = new Date();
    }
    if (a.featured && a.status !== 'published') throw new HttpError(400, 'Only published articles can be featured');
    await a.save();
    res.json({ data: { _id: a._id, featured: a.featured, status: a.status } });
  })
);

/* ---------------------------------------------------------------- comments */
router.get(
  '/comments',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query, 15);
    const [items, total] = await Promise.all([
      Comment.find().populate('author', 'name email').populate('article', 'title slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Comment.countDocuments(),
    ]);
    res.json({ data: items, pagination: pageMeta(page, limit, total) });
  })
);

/* ---------------------------------------------------------------- messages */
router.get(
  '/messages',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query, 15);
    const [items, total] = await Promise.all([Message.find().sort({ createdAt: -1 }).skip(skip).limit(limit), Message.countDocuments()]);
    res.json({ data: items, pagination: pageMeta(page, limit, total) });
  })
);

router.patch(
  '/messages/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const m = await Message.findByIdAndUpdate(req.params.id, { read: !!(req.body || {}).read }, { new: true });
    if (!m) throw new HttpError(404, 'Message not found');
    res.json({ data: m });
  })
);

router.delete(
  '/messages/:id',
  validId(),
  asyncHandler(async (req, res) => {
    const m = await Message.findByIdAndDelete(req.params.id);
    if (!m) throw new HttpError(404, 'Message not found');
    res.json({ message: 'Message deleted' });
  })
);

module.exports = router;
