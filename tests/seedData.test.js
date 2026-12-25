const { CATEGORIES, AUTHORS, ENRICH, NEW_ARTICLES } = require('../src/seedData');
const { toText } = require('../src/utils/content');

const catNames = new Set(CATEGORIES.map(([n]) => n));
const all = [...NEW_ARTICLES, ...Object.entries(ENRICH).map(([title, e]) => ({ title, ...e }))];

describe('demo seed content', () => {
  test('covers the requested topic areas', () => {
    ['Lifestyle', 'Travel', 'Technology', 'Personal Stories', 'Creativity', 'Food', 'Culture'].forEach((c) => expect(catNames).toContain(c));
  });

  test('has 15-20 unique articles (new + enriched originals)', () => {
    expect(all.length).toBeGreaterThanOrEqual(15);
    expect(all.length).toBeLessThanOrEqual(20);
    expect(new Set(all.map((a) => a.title)).size).toBe(all.length);
  });

  test.each(NEW_ARTICLES.map((a) => [a.title, a]))('%s is complete and fits the schema limits', (_t, a) => {
    expect(catNames).toContain(a.category);
    expect(AUTHORS[a.author]).toBeDefined();
    expect(a.title.length).toBeLessThanOrEqual(150);
    expect(a.excerpt.length).toBeGreaterThan(40);
    expect(a.excerpt.length).toBeLessThanOrEqual(300);
    expect(a.tags.length).toBeGreaterThanOrEqual(3);
    expect(a.tags.length).toBeLessThanOrEqual(8);
    a.tags.forEach((t) => { expect(t).toBe(t.toLowerCase()); expect(t.length).toBeLessThanOrEqual(30); });
    expect(toText(a.content).split(' ').length).toBeGreaterThan(200);
    expect(a.content).not.toMatch(/<script|onerror=|javascript:/i);
  });

  test('every cover is an https Unsplash image URL within the 500-char schema limit and is not reused', () => {
    const { img } = require('../src/seedData');
    const ids = all.map((a) => a.cover);
    ids.forEach((id) => {
      const url = img(id);
      expect(url).toMatch(/^https:\/\/images\.unsplash\.com\/photo-[\w-]+\?/);
      expect(url.length).toBeLessThanOrEqual(500);
    });
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('demo writers use reserved example addresses', () => {
    Object.values(AUTHORS).forEach((a) => expect(a.email).toMatch(/@demo\.example$/));
  });
});
