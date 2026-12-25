/**
 * Seed script.
 *   npm run seed        -> default categories + admin account (needs ADMIN_EMAIL / ADMIN_PASSWORD)
 *   npm run seed:demo   -> additionally creates a demo author and sample articles
 * Safe to re-run: existing records are left untouched.
 */
const mongoose = require('mongoose');
const env = require('./config/env');
const { User, Category, Article } = require('./models');

const crypto = require('crypto');
const { CATEGORIES, AUTHORS, ENRICH, NEW_ARTICLES, img } = require('./seedData');
const { makeExcerpt } = require('./utils/content');

const DAY = 86400000;
const isDemo = (user) => !!user && /@demo\.example$/.test(user.email || '');

async function seed({ demo = false } = {}) {
  for (const [name, description] of CATEGORIES) {
    if (!(await Category.findOne({ name }))) await Category.create({ name, description });
  }
  console.log('Categories ready');

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const email = ADMIN_EMAIL.toLowerCase();
    if (!(await User.findOne({ email }))) {
      await User.create({ name: ADMIN_NAME || 'Site Admin', email, password: ADMIN_PASSWORD, role: 'admin' });
      console.log(`Admin created: ${email}`);
    } else console.log('Admin already exists');
  } else console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set – skipping admin creation');

  if (!demo) return;

  // Demo writers (never touched if they already exist; passwords are random and not recoverable).
  const authors = {};
  for (const [key, a] of Object.entries(AUTHORS)) {
    let u = await User.findOne({ email: a.email });
    if (!u) {
      u = await User.create({
        name: a.name, email: a.email, bio: a.bio,
        password: (key === 'maya' && process.env.DEMO_PASSWORD) || `${crypto.randomBytes(12).toString('hex')}aA1`,
      });
    }
    authors[key] = u;
  }
  const cats = Object.fromEntries((await Category.find()).map((c) => [c.name, c._id]));

  // 1) Enrich the original demo stubs – only while they are still untouched demo content.
  let enriched = 0;
  for (const [title, e] of Object.entries(ENRICH)) {
    const a = await Article.findOne({ title }).populate('author', 'email');
    if (!a || !isDemo(a.author)) continue; // never modify user-created content
    let changed = false;
    if (!a.coverImage) { a.coverImage = img(e.cover); changed = true; }
    if (!a.excerpt) { a.excerpt = e.excerpt; changed = true; }
    if (a.readingTime <= 1 && e.content && a.content.length < 900) { a.content = e.content; a.excerpt = e.excerpt; changed = true; }
    if (!a.views && e.views) { a.views = e.views; changed = true; }
    if (changed) { a.author = a.author._id; await a.save(); enriched++; }
  }

  // 2) Create missing sample articles (matched by title, so re-running never duplicates or overwrites).
  let created = 0;
  for (const d of NEW_ARTICLES) {
    if (await Article.findOne({ title: d.title })) continue;
    await Article.create({
      title: d.title,
      excerpt: d.excerpt || makeExcerpt(d.content),
      content: d.content,
      coverImage: img(d.cover),
      category: cats[d.category],
      tags: d.tags,
      author: authors[d.author]._id,
      status: 'published',
      featured: !!d.featured,
      views: d.views || 0,
      publishedAt: new Date(Date.now() - d.daysAgo * DAY - (d.daysAgo ? 3600000 * 2 : 0)),
    });
    created++;
  }
  console.log(`Demo content ready (${created} created, ${enriched} enriched)`);
}

module.exports = { seed };

if (require.main === module) {
  (async () => {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
    await seed({ demo: process.argv.includes('--demo') });
    await mongoose.disconnect();
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
