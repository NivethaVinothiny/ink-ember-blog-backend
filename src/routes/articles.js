const router = require('express').Router();
const mongoose = require('mongoose');
const { Article, Category, Comment, User } = require('../models');
const { auth, optionalAuth, validId } = require('../middleware');
const { HttpError, asyncHandler, paginate, pageMeta, str, escapeRegex } = require('../utils/http');
const { validate, v } = require('../utils/validate');
const { cleanHtml, cleanText, makeExcerpt, toText } = require('../utils/content');

const AUTHOR_FIELDS = 'name avatar bio';
const populate = [
  { path: 'author', select: AUTHOR_FIELDS },
  { path: 'category', select: 'name slug' },
];

const isAdmin = (u) => u && u.role === 'admin';
const isOwner = (u, a) => u && String(a.author._id || a.author) === String(u._id);

/** Public shape of an article (hides the raw likes array, adds viewer flags). */
function shape(doc, user) {
  const a = doc.toObject ? doc.toObject() : doc;
  const likes = a.likes || [];
  a.likesCount = likes.length;
  a.liked = !!user && likes.some((id) => String(id) === String(user._id));
  a.bookmarked = !!user && (user.bookmarks || []).some((id) => String(id) === String(a._id));
  delete a.likes;
  delete a.__v;
  return a;
}

async function listQuery(req, base) {
  const { page, limit, skip } = paginate(req.query);
  const filter = { ...base };
  const q = str(req.query.q);
  if (q) {
    const rx = new RegExp(escapeRegex(q.slice(0, 80)), 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }
  const category = str(req.query.category);
  if (category) {
    const cat = await Category.findOne({ slug: category });
    filter.category = cat ? cat._id : null;
  }
  const tag = str(req.query.tag).toLowerCase();
  if (tag) filter.tags = tag;
  const author = str(req.query.author);
  if (author) {
    if (!mongoose.isValidObjectId(author)) throw new HttpError(404, 'Author not found');
    filter.author = author;
  }
  const sort = req.query.sort === 'popular' ? { views: -1, publishedAt: -1 } : { publishedAt: -1, createdAt: -1 };
  const [items, total] = await Promise.all([
    Article.find(filter).select('-content').populate(populate).sort(sort).skip(skip).limit(limit),
    Article.countDocuments(filter),
  ]);
  return { data: items.map((a) => shape(a, req.user)), pagination: pageMeta(page, limit, total) };
}

/* ----------------------------------------------------- public collections */
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => res.json(await listQuery(req, { status: 'published' })))
);

router.get(
  '/featured',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const limit = Math.min(6, Math.max(1, parseInt(req.query.limit, 10) || 3));
    const featured = await Article.find({ status: 'published', featured: true })
      .select('-content').populate(populate).sort({ publishedAt: -1 }).limit(limit);
    let items = featured;
    if (items.length < limit) {
      const extra = await Article.find({ status: 'published', _id: { $nin: items.map((a) => a._id) } })
        .select('-content').populate(populate).sort({ publishedAt: -1 }).limit(limit - items.length);
      items = [...items, ...extra];
    }
    res.json({ data: items.map((a) => shape(a, req.user)) });
  })
);

/* ------------------------------------------------- the signed-in user's own */
router.get(
  '/mine',
  auth,
  asyncHandler(async (req, res) => {
    const base = { author: req.user._id };
    if (['draft', 'published'].includes(req.query.status)) base.status = req.query.status;
    res.json(await listQuery(req, base));
  })
);

router.get(
  '/bookmarks',
  auth,
  asyncHandler(async (req, res) => {
    const items = await Article.find({ _id: { $in: req.user.bookmarks }, status: 'published' })
      .select('-content').populate(populate).sort({ publishedAt: -1 });
    res.json({ data: items.map((a) => shape(a, req.user)) });
  })
);

/** Raw article by id for the editor (owner or admin only, any status). */
router.get(
  '/id/:id',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const a = await Article.findById(req.params.id).populate(populate);
    if (!a) throw new HttpError(404, 'Article not found');
    if (!isOwner(req.user, a) && !isAdmin(req.user)) throw new HttpError(403, 'You can only edit your own articles');
    res.json({ data: shape(a, req.user) });
  })
);

/* ------------------------------------------------------------------ create */
function articleInput(body, { partial = false } = {}) {
  const rules = {
    title: v.text('Title', 3, 150),
    content: (val) => (toText(cleanHtml(val)).length < 20 ? 'Article content must be at least 20 characters' : undefined),
    excerpt: v.optionalText('Excerpt', 300),
    coverImage: (val) => {
      if (val == null || val === '') return;
      if (typeof val !== 'string' || !/^(https?:\/\/|\/api\/uploads\/)/i.test(val.trim())) return 'Cover must be an uploaded image or http(s) URL';
    },
    category: (val) => (mongoose.isValidObjectId(val) ? undefined : 'Choose a category'),
    status: (val) => (val === undefined || ['draft', 'published'].includes(val) ? undefined : 'Status must be draft or published'),
    tags: (val) => {
      if (val == null) return;
      if (!Array.isArray(val) || val.length > 8) return 'Use at most 8 tags';
      if (val.some((t) => typeof t !== 'string' || t.trim().length > 30)) return 'Each tag must be under 30 characters';
    },
  };
  if (partial) {
    for (const k of Object.keys(rules)) {
      const rule = rules[k];
      rules[k] = (val, b) => (b[k] === undefined ? undefined : rule(val, b));
    }
  }
  validate(body, rules);
  const out = {};
  if (body.title !== undefined) out.title = cleanText(body.title);
  if (body.content !== undefined) out.content = cleanHtml(body.content);
  if (body.excerpt !== undefined) out.excerpt = cleanText(body.excerpt);
  if (body.coverImage !== undefined) out.coverImage = String(body.coverImage || '').trim();
  if (body.category !== undefined) out.category = body.category;
  if (body.status !== undefined) out.status = body.status;
  if (body.tags !== undefined) out.tags = [...new Set(body.tags.map((t) => cleanText(t).toLowerCase()).filter(Boolean))];
  return out;
}

router.post(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const input = articleInput(req.body || {});
    if (!(await Category.exists({ _id: input.category }))) throw new HttpError(400, 'Category does not exist', { category: 'Choose a valid category' });
    if (!input.excerpt) input.excerpt = makeExcerpt(input.content);
    const article = new Article({ ...input, author: req.user._id });
    if (article.status === 'published') article.publishedAt = new Date();
    await article.save();
    await article.populate(populate);
    res.status(201).json({ data: shape(article, req.user) });
  })
);

router.put(
  '/:id',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const article = await Article.findById(req.params.id);
    if (!article) throw new HttpError(404, 'Article not found');
    if (!isOwner(req.user, article) && !isAdmin(req.user)) throw new HttpError(403, 'You can only edit your own articles');
    const input = articleInput(req.body || {}, { partial: true });
    if (input.category && !(await Category.exists({ _id: input.category }))) throw new HttpError(400, 'Category does not exist', { category: 'Choose a valid category' });
    Object.assign(article, input);
    if (input.content !== undefined && input.excerpt === undefined && !req.body.excerpt) article.excerpt = makeExcerpt(article.content);
    if (article.status === 'published' && !article.publishedAt) article.publishedAt = new Date();
    await article.save();
    await article.populate(populate);
    res.json({ data: shape(article, req.user) });
  })
);

router.delete(
  '/:id',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const article = await Article.findById(req.params.id);
    if (!article) throw new HttpError(404, 'Article not found');
    if (!isOwner(req.user, article) && !isAdmin(req.user)) throw new HttpError(403, 'You can only delete your own articles');
    await Promise.all([article.deleteOne(), Comment.deleteMany({ article: article._id }), User.updateMany({}, { $pull: { bookmarks: article._id } })]);
    res.json({ message: 'Article deleted' });
  })
);

/* ------------------------------------------------------------ interactions */
async function publishedById(id) {
  const a = await Article.findOne({ _id: id, status: 'published' });
  if (!a) throw new HttpError(404, 'Article not found');
  return a;
}

router.post(
  '/:id/like',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const a = await publishedById(req.params.id);
    const liked = a.likes.some((id) => String(id) === String(req.user._id));
    const updated = await Article.findByIdAndUpdate(a._id, liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } }, { new: true });
    res.json({ liked: !liked, likesCount: updated.likes.length });
  })
);

router.post(
  '/:id/bookmark',
  auth,
  validId(),
  asyncHandler(async (req, res) => {
    const a = await publishedById(req.params.id);
    const has = req.user.bookmarks.some((id) => String(id) === String(a._id));
    await User.updateOne({ _id: req.user._id }, has ? { $pull: { bookmarks: a._id } } : { $addToSet: { bookmarks: a._id } });
    res.json({ bookmarked: !has });
  })
);

/* ---------------------------------------------------------- single article */
router.get(
  '/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const a = await Article.findOne({ slug: str(req.params.slug) }).populate(populate);
    if (!a) throw new HttpError(404, 'Article not found');
    const canSeeDraft = isOwner(req.user, a) || isAdmin(req.user);
    if (a.status !== 'published' && !canSeeDraft) throw new HttpError(404, 'Article not found');
    if (a.status === 'published' && !isOwner(req.user, a)) Article.updateOne({ _id: a._id }, { $inc: { views: 1 } }).catch(() => {});
    const commentsCount = await Comment.countDocuments({ article: a._id });
    res.json({ data: { ...shape(a, req.user), commentsCount } });
  })
);

router.get(
  '/:slug/related',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const a = await Article.findOne({ slug: str(req.params.slug), status: 'published' });
    if (!a) throw new HttpError(404, 'Article not found');
    const base = { status: 'published', _id: { $ne: a._id } };
    let items = await Article.find({ ...base, $or: [{ category: a.category }, { tags: { $in: a.tags } }] })
      .select('-content').populate(populate).sort({ publishedAt: -1 }).limit(3);
    if (items.length < 3) {
      const more = await Article.find({ ...base, _id: { $nin: [a._id, ...items.map((i) => i._id)] } })
        .select('-content').populate(populate).sort({ publishedAt: -1 }).limit(3 - items.length);
      items = [...items, ...more];
    }
    res.json({ data: items.map((i) => shape(i, req.user)) });
  })
);

/* ---------------------------------------------------------------- comments */
router.get(
  '/:slug/comments',
  asyncHandler(async (req, res) => {
    const a = await Article.findOne({ slug: str(req.params.slug), status: 'published' });
    if (!a) throw new HttpError(404, 'Article not found');
    const comments = await Comment.find({ article: a._id }).populate('author', 'name avatar').sort({ createdAt: -1 }).limit(200);
    res.json({ data: comments });
  })
);

router.post(
  '/:slug/comments',
  auth,
  asyncHandler(async (req, res) => {
    const a = await Article.findOne({ slug: str(req.params.slug), status: 'published' });
    if (!a) throw new HttpError(404, 'Article not found');
    validate(req.body || {}, { body: v.text('Comment', 1, 1000) });
    const c = await Comment.create({ article: a._id, author: req.user._id, body: cleanText(req.body.body) });
    await c.populate('author', 'name avatar');
    res.status(201).json({ data: c });
  })
);

module.exports = router;
