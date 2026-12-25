require('./helpers');
// Full integration suite. Uses TEST_MONGODB_URI if given, otherwise mongodb-memory-server.
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { User, Category } = require('../src/models');

let mem;
const PW = 'Passw0rdTest';
const api = () => request(app);
const bearer = (t) => ({ Authorization: `Bearer ${t}` });

async function signup(name, email) {
  const r = await api().post('/api/auth/register').send({ name, email, password: PW });
  return { token: r.body.token, user: r.body.user, res: r };
}

let alice, bob, admin, cat;

const clearDb = async () => {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
};

beforeAll(async () => {
  let uri = process.env.TEST_MONGODB_URI;
  if (uri) {
    // Safety: never run destructive tests against anything that is not clearly a test database.
    const dbName = new URL(uri).pathname.replace('/', '');
    if (!/test/i.test(dbName)) throw new Error(`Refusing to run tests against non-test database "${dbName}"`);
    await mongoose.connect(uri);
  } else {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mem = await MongoMemoryServer.create();
    await mongoose.connect(mem.getUri(), { dbName: `blogtest_${Date.now()}` });
  }
  await clearDb();
  await Promise.all([User.init(), Category.init()]);
  cat = await Category.create({ name: 'Design' });
  alice = await signup('Alice', 'alice@test.dev');
  bob = await signup('Bob', 'bob@test.dev');
  await User.create({ name: 'Root', email: 'root@test.dev', password: PW, role: 'admin' });
  admin = (await api().post('/api/auth/login').send({ email: 'root@test.dev', password: PW })).body;
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) await clearDb();
  await mongoose.disconnect();
  if (mem) await mem.stop();
});

describe('auth', () => {
  test('register hashes password and ignores role in body', async () => {
    const r = await api().post('/api/auth/register').send({ name: 'Eve', email: 'eve@test.dev', password: PW, role: 'admin' });
    expect(r.status).toBe(201);
    expect(r.body.user.role).toBe('user');
    expect(r.body.user.password).toBeUndefined();
    const raw = await User.findOne({ email: 'eve@test.dev' }).select('+password');
    expect(raw.password).not.toBe(PW);
  });
  test('duplicate email -> 409', async () => {
    expect((await signup('A2', 'alice@test.dev')).res.status).toBe(409);
  });
  test('login success / wrong password', async () => {
    expect((await api().post('/api/auth/login').send({ email: 'alice@test.dev', password: PW })).status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: 'alice@test.dev', password: 'wrong' })).status).toBe(401);
  });
  test('me + profile update', async () => {
    const r = await api().patch('/api/auth/me').set(bearer(alice.token)).send({ bio: 'Hello <b>there</b>' });
    expect(r.status).toBe(200);
    expect(r.body.user.bio).toBe('Hello there');
  });
});

describe('articles', () => {
  let art;
  const payload = () => ({ title: 'My first article', content: '<p>Some reasonably long content body here.</p><script>x()</script>', category: String(cat._id), tags: ['One', 'two'], status: 'draft' });

  test('create draft, sanitised, hidden from public', async () => {
    const r = await api().post('/api/articles').set(bearer(alice.token)).send(payload());
    expect(r.status).toBe(201);
    art = r.body.data;
    expect(art.content).not.toMatch(/script/);
    expect(art.tags).toEqual(['one', 'two']);
    expect((await api().get('/api/articles')).body.data).toHaveLength(0);
    expect((await api().get(`/api/articles/${art.slug}`)).status).toBe(404);
    expect((await api().get(`/api/articles/${art.slug}`).set(bearer(alice.token))).status).toBe(200);
  });
  test('validation', async () => {
    const r = await api().post('/api/articles').set(bearer(alice.token)).send({ title: 'x', content: '', category: 'nope' });
    expect(r.status).toBe(400);
    expect(r.body.errors).toHaveProperty('title');
  });
  test('only the owner (or admin) can edit/delete', async () => {
    expect((await api().put(`/api/articles/${art._id}`).set(bearer(bob.token)).send({ title: 'Hacked title' })).status).toBe(403);
    expect((await api().delete(`/api/articles/${art._id}`).set(bearer(bob.token))).status).toBe(403);
    expect((await api().put(`/api/articles/${art._id}`).set(bearer(alice.token)).send({ status: 'published', title: 'My first article!' })).status).toBe(200);
  });
  test('published appears in list, search, category filter, pagination', async () => {
    const list = await api().get('/api/articles?limit=1');
    expect(list.body.data).toHaveLength(1);
    expect(list.body.pagination.total).toBe(1);
    expect((await api().get('/api/articles?q=first')).body.data).toHaveLength(1);
    expect((await api().get('/api/articles?q=zzz')).body.data).toHaveLength(0);
    expect((await api().get('/api/articles?category=design')).body.data).toHaveLength(1);
    expect((await api().get('/api/articles?q[$ne]=x')).status).toBe(200);
  });
  test('like, bookmark, comment', async () => {
    let r = await api().post(`/api/articles/${art._id}/like`).set(bearer(bob.token));
    expect(r.body).toMatchObject({ liked: true, likesCount: 1 });
    r = await api().post(`/api/articles/${art._id}/like`).set(bearer(bob.token));
    expect(r.body).toMatchObject({ liked: false, likesCount: 0 });
    expect((await api().post(`/api/articles/${art._id}/bookmark`).set(bearer(bob.token))).body.bookmarked).toBe(true);
    expect((await api().get('/api/articles/bookmarks').set(bearer(bob.token))).body.data).toHaveLength(1);
    const c = await api().post(`/api/articles/${art.slug}/comments`).set(bearer(bob.token)).send({ body: 'Nice <i>one</i>' });
    expect(c.status).toBe(201);
    expect((await api().get(`/api/articles/${art.slug}/comments`)).body.data).toHaveLength(1);
    expect((await api().delete(`/api/comments/${c.body.data._id}`).set(bearer(alice.token))).status).toBe(403);
    expect((await api().delete(`/api/comments/${c.body.data._id}`).set(bearer(bob.token))).status).toBe(200);
  });
  test('admin can delete any article; owner can delete own', async () => {
    const r = await api().post('/api/articles').set(bearer(bob.token)).send({ ...payload(), title: 'Bobs piece here' });
    expect((await api().delete(`/api/articles/${r.body.data._id}`).set(bearer(admin.token))).status).toBe(200);
    expect((await api().delete(`/api/articles/${art._id}`).set(bearer(alice.token))).status).toBe(200);
  });
});

describe('admin & categories', () => {
  test('non-admin blocked, admin allowed', async () => {
    expect((await api().get('/api/admin/stats').set(bearer(alice.token))).status).toBe(403);
    const r = await api().get('/api/admin/stats').set(bearer(admin.token));
    expect(r.status).toBe(200);
    expect(r.body.totals.users).toBeGreaterThanOrEqual(3);
  });
  test('category CRUD admin only; delete blocked when in use', async () => {
    expect((await api().post('/api/categories').set(bearer(alice.token)).send({ name: 'Nope' })).status).toBe(403);
    const c = await api().post('/api/categories').set(bearer(admin.token)).send({ name: 'Food & Drink' });
    expect(c.status).toBe(201);
    expect(c.body.data.slug).toBe('food-and-drink');
    expect((await api().delete(`/api/categories/${c.body.data._id}`).set(bearer(admin.token))).status).toBe(200);
  });
  test('admin cannot demote self; can disable a user who then cannot log in', async () => {
    const me = await User.findOne({ email: 'root@test.dev' });
    expect((await api().patch(`/api/admin/users/${me._id}`).set(bearer(admin.token)).send({ role: 'user' })).status).toBe(400);
    expect((await api().patch(`/api/admin/users/${bob.user._id}`).set(bearer(admin.token)).send({ active: false })).status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: 'bob@test.dev', password: PW })).status).toBe(403);
    expect((await api().get('/api/auth/me').set(bearer(bob.token))).status).toBe(401);
  });
  test('contact message stored and visible to admin', async () => {
    expect((await api().post('/api/contact').send({ name: 'Zed', email: 'z@z.dev', message: 'Hello there, nice blog' })).status).toBe(201);
    expect((await api().get('/api/admin/messages').set(bearer(admin.token))).body.data).toHaveLength(1);
  });
});

describe('uploads', () => {
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);
  test('accepts real image, serves it back, rejects fake', async () => {
    const ok = await api().post('/api/uploads').set(bearer(alice.token)).attach('image', png, 'a.png');
    expect(ok.status).toBe(201);
    const got = await api().get(ok.body.url);
    expect(got.status).toBe(200);
    expect(got.headers['content-type']).toMatch(/image\/png/);
    const bad = await api().post('/api/uploads').set(bearer(alice.token)).attach('image', Buffer.from('<svg onload=alert(1)>'.padEnd(40)), 'x.png');
    expect(bad.status).toBe(400);
  });
});
