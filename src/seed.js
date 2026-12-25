/**
 * Seed script.
 *   npm run seed        -> default categories + admin account (needs ADMIN_EMAIL / ADMIN_PASSWORD)
 *   npm run seed:demo   -> additionally creates a demo author and sample articles
 * Safe to re-run: existing records are left untouched.
 */
const mongoose = require('mongoose');
const env = require('./config/env');
const { User, Category, Article } = require('./models');

const CATEGORIES = [
  ['Design', 'Visual culture, typography and the craft of making things look right.'],
  ['Technology', 'Tools, code and the ideas shaping how we build.'],
  ['Culture', 'Essays on art, books, film and everyday life.'],
  ['Travel', 'Places worth the detour, and the stories they hold.'],
  ['Wellbeing', 'Slow living, routines and looking after your mind.'],
];

const p = (...t) => t.map((x) => `<p>${x}</p>`).join('');
const DEMO = [
  {
    title: 'The Quiet Return of Editorial Design on the Web',
    category: 'Design', tags: ['typography', 'layout', 'web'], featured: true,
    content:
      p('For a decade the web optimised for speed of scanning: cards, carousels and endless feeds. Lately something quieter is happening. Designers are borrowing from print again — generous margins, confident serif headlines and a clear sense of hierarchy.',
        'The result is not nostalgia. It is a recognition that long-form reading deserves room to breathe.') +
      '<h2>Hierarchy is a promise</h2>' +
      p('A headline tells you what matters; a deck tells you why; the body rewards you for staying. When each layer is consistent, readers learn the rules in seconds and stop thinking about the interface at all.') +
      '<blockquote>Good typography is invisible. Great typography is felt.</blockquote>' +
      p('Start with a restrained palette, one display typeface and one text typeface, and let whitespace do the heavy lifting.'),
  },
  {
    title: 'Building a REST API You Will Still Enjoy in a Year',
    category: 'Technology', tags: ['node', 'api', 'architecture'], featured: true,
    content:
      p('Most APIs do not fail because of a clever bug. They fail because nobody can remember why a route behaves the way it does.') +
      '<h2>Make the boring parts boring</h2>' +
      '<ul><li>Validate input at the edge and fail with useful messages.</li><li>Keep authorisation checks next to the data they protect.</li><li>Return the same error shape everywhere.</li></ul>' +
      p('Consistency is a feature. A new teammate should be able to guess the shape of an endpoint before reading its code.'),
  },
  {
    title: 'Why Slow Mornings Make Better Days',
    category: 'Wellbeing', tags: ['routine', 'focus'], featured: true,
    content:
      p('The phone stays in another room for the first thirty minutes. Water, a window, something warm to drink. It sounds trivial, and that is the point.') +
      '<h2>Protect the first hour</h2>' +
      p('What you do before the world reaches you sets the tone for everything that follows. Treat that hour as the one part of the day that belongs entirely to you.'),
  },
  {
    title: 'Three Days in Lisbon Without a Checklist',
    category: 'Travel', tags: ['portugal', 'city-guide'],
    content:
      p('Lisbon rewards wandering. Climb a hill with no destination, stop when a tiled facade catches the light, and eat whatever the neighbourhood is eating.') +
      '<h2>Where to start</h2>' +
      p('Begin in Alfama before the crowds, drift down toward the river and finish with sunset from a miradouro. Everything else is a bonus.'),
  },
  {
    title: 'Reading Slowly in a Fast Culture',
    category: 'Culture', tags: ['books', 'attention'],
    content:
      p('Finishing fewer books, but remembering them. That is the quiet promise of slow reading.') +
      p('Keep a pencil nearby, argue with the margins and let a good paragraph sit for a day before moving on.'),
  },
  {
    title: 'A Practical Guide to Colour Palettes That Age Well',
    category: 'Design', tags: ['colour', 'branding'],
    content:
      p('Trends fade; relationships between colours do not. Pair one warm, earthy tone with a cool, quiet one and give both plenty of neutral space.') +
      '<h2>Start with contrast</h2>' +
      p('Check every text and background pair for legibility first, then decide how much personality the rest of the palette can carry.'),
  },
];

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

  if (demo) {
    const email = 'editor@demo.example';
    let author = await User.findOne({ email });
    if (!author) {
      author = await User.create({ name: 'Maya Linden', email, password: process.env.DEMO_PASSWORD || require('crypto').randomBytes(12).toString('hex') + 'a1', bio: 'Writer and designer exploring how things look, work and feel.' });
    }
    const cats = Object.fromEntries((await Category.find()).map((c) => [c.name, c._id]));
    let i = 0;
    for (const d of DEMO) {
      if (await Article.findOne({ title: d.title })) continue;
      const publishedAt = new Date(Date.now() - i++ * 86400000 * 2);
      await Article.create({ ...d, category: cats[d.category], author: author._id, status: 'published', publishedAt });
    }
    console.log('Demo content ready');
  }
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
