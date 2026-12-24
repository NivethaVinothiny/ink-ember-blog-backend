const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');
const crypto = require('crypto');
const { readingTime } = require('../utils/content');

const { Schema } = mongoose;
const oid = Schema.Types.ObjectId;

/* ------------------------------------------------------------------ User */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    bio: { type: String, default: '', maxlength: 400 },
    avatar: { type: String, default: '', maxlength: 500 },
    active: { type: Boolean, default: true },
    bookmarks: [{ type: oid, ref: 'Article' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function compare(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

/* -------------------------------------------------------------- Category */
const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 40 },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: '', maxlength: 200 },
  },
  { timestamps: true }
);

categorySchema.pre('validate', function makeSlug(next) {
  if (this.isModified('name')) this.slug = slugify(this.name, { lower: true, strict: true });
  next();
});

/* --------------------------------------------------------------- Article */
const articleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, unique: true, index: true },
    excerpt: { type: String, default: '', maxlength: 300 },
    content: { type: String, required: true },
    coverImage: { type: String, default: '', maxlength: 500 },
    category: { type: oid, ref: 'Category', required: true, index: true },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    author: { type: oid, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    publishedAt: { type: Date },
    likes: [{ type: oid, ref: 'User' }],
    views: { type: Number, default: 0 },
    readingTime: { type: Number, default: 1 },
  },
  { timestamps: true }
);

articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ tags: 1 });

articleSchema.pre('validate', function prepare(next) {
  if (!this.slug) {
    const base = slugify(this.title, { lower: true, strict: true }).slice(0, 60) || 'article';
    this.slug = `${base}-${crypto.randomBytes(3).toString('hex')}`;
  }
  if (this.isModified('content')) this.readingTime = readingTime(this.content);
  next();
});

/* --------------------------------------------------------------- Comment */
const commentSchema = new Schema(
  {
    article: { type: oid, ref: 'Article', required: true, index: true },
    author: { type: oid, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true }
);

/* --------------------------------------------------------------- Message */
const messageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    subject: { type: String, default: '', trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ----------------------------------------------------------------- Image */
const imageSchema = new Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: Number,
    owner: { type: oid, ref: 'User' },
  },
  { timestamps: true }
);

const m = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

module.exports = {
  User: m('User', userSchema),
  Category: m('Category', categorySchema),
  Article: m('Article', articleSchema),
  Comment: m('Comment', commentSchema),
  Message: m('Message', messageSchema),
  Image: m('Image', imageSchema),
};
