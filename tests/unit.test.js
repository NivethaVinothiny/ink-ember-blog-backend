require('./helpers');
const request = require('supertest');
const app = require('../src/app');
const { cleanHtml, makeExcerpt, readingTime } = require('../src/utils/content');
const { escapeRegex, paginate } = require('../src/utils/http');

// These tests never touch the database: they cover validation, auth guards and sanitising.
describe('content sanitising', () => {
  test('strips scripts, handlers and javascript: links', () => {
    const out = cleanHtml('<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">l</a><img src="x" onerror="y()">');
    expect(out).not.toMatch(/script|onclick|onerror|javascript:/i);
    expect(out).toContain('<p>Hi</p>');
  });
  test('external links get safe rel/target', () => {
    expect(cleanHtml('<a href="https://a.com">a</a>')).toMatch(/rel="noopener noreferrer nofollow"/);
  });
  test('excerpt and reading time', () => {
    expect(makeExcerpt('<p>' + 'word '.repeat(100) + '</p>', 50).length).toBeLessThanOrEqual(52);
    expect(readingTime('<p>short</p>')).toBe(1);
  });
});

describe('helpers', () => {
  test('escapeRegex', () => expect(escapeRegex('a.b*c')).toBe('a\\.b\\*c'));
  test('paginate clamps', () => {
    expect(paginate({ page: '-3', limit: '999' })).toMatchObject({ page: 1, limit: 50, skip: 0 });
  });
});

describe('API guards (no database needed)', () => {
  test('health responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  test('unknown route -> 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
  test('protected routes require a token', async () => {
    for (const [m, p] of [['get', '/api/auth/me'], ['post', '/api/articles'], ['get', '/api/articles/mine'], ['get', '/api/admin/stats'], ['post', '/api/uploads']]) {
      const res = await request(app)[m](p);
      expect(res.status).toBe(401);
    }
  });
  test('garbage token -> 401', async () => {
    const res = await request(app).get('/api/admin/stats').set('Authorization', 'Bearer not.a.token');
    expect(res.status).toBe(401);
  });
  test('register validation errors per field', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: 'short' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });
  test('contact validation', async () => {
    const res = await request(app).post('/api/contact').send({ name: 'Al', email: 'x', message: 'hi' });
    expect(res.status).toBe(400);
  });
  test('malformed JSON -> 400', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
  test('CORS blocks unknown origins and allows configured one', async () => {
    const bad = await request(app).get('/api/health').set('Origin', 'http://evil.example');
    expect(bad.status).toBe(403);
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:3000');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });
});
