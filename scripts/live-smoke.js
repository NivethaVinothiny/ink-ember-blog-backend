/**
 * End-to-end smoke test against a DEPLOYED API (and optionally the deployed frontend).
 *   LIVE_API_URL=https://api.example.com LIVE_WEB_URL=https://site.example.com \
 *   SMOKE_ADMIN_EMAIL=... SMOKE_ADMIN_PASSWORD=... node scripts/live-smoke.js
 * Creates two throw-away users and one article, then deletes them again through the admin API.
 */
const API = (process.env.LIVE_API_URL || '').replace(/\/$/, '');
const WEB = (process.env.LIVE_WEB_URL || '').replace(/\/$/, '');
if (!API) { console.error('LIVE_API_URL is required'); process.exit(2); }

let failures = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ` – ${extra}` : ''}`); if (!cond) failures++; };
const call = async (method, path, { token, body, headers = {} } = {}) => {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(60000),
  });
  let json = null;
  try { json = await res.json(); } catch { /* not json */ }
  return { status: res.status, json, headers: res.headers };
};

(async () => {
  const stamp = Date.now();
  const pw = `Smoke${stamp}x1`;
  const users = [];

  // wake a sleeping free instance, then check health
  let health;
  for (let i = 0; i < 6; i++) { try { health = await call('GET', '/health'); if (health.status === 200) break; } catch { /* retry */ } await new Promise((r) => setTimeout(r, 5000)); }
  ok('health: API up and database connected', health?.json?.status === 'ok' && health.json.database === 'connected');

  const cats = await call('GET', '/categories');
  ok('categories seeded', cats.status === 200 && cats.json.data.length >= 1, `${cats.json?.data?.length} categories`);
  const list = await call('GET', '/articles?limit=3');
  ok('public article list works', list.status === 200 && list.json.pagination.total >= 1, `${list.json?.pagination?.total} published`);
  const feat = await call('GET', '/articles/featured');
  ok('featured articles', feat.status === 200 && feat.json.data.length >= 1);
  if (list.json?.data?.[0]) {
    const one = await call('GET', `/articles/${list.json.data[0].slug}`);
    ok('article page + author populated', one.status === 200 && one.json.data.author?.name && one.json.data.content);
    const rel = await call('GET', `/articles/${list.json.data[0].slug}/related`);
    ok('related articles', rel.status === 200 && Array.isArray(rel.json.data));
  }
  const search = await call('GET', '/articles?q=design');
  ok('search endpoint', search.status === 200);

  // CORS
  if (WEB) {
    const good = await call('OPTIONS', '/articles', { headers: { Origin: WEB, 'Access-Control-Request-Method': 'GET' } });
    ok('CORS allows the deployed frontend origin', good.headers.get('access-control-allow-origin') === WEB);
    const bad = await fetch(`${API}/api/health`, { headers: { Origin: 'https://evil.example' } });
    ok('CORS rejects unknown origin', bad.status === 403);
  }

  // users
  const reg = async (n) => {
    const email = `smoke${n}.${stamp}@inkember.example`;
    const r = await call('POST', '/auth/register', { body: { name: `Smoke Tester ${n}`, email, password: pw } });
    ok(`register user ${n}`, r.status === 201 && r.json.token && !r.json.user.password && r.json.user.role === 'user');
    if (r.json?.user) users.push(r.json.user._id);
    return { token: r.json?.token, email, id: r.json?.user?._id };
  };
  const a = await reg(1);
  const b = await reg(2);
  const login = await call('POST', '/auth/login', { body: { email: a.email, password: pw } });
  ok('login', login.status === 200 && !!login.json.token);
  ok('wrong password rejected', (await call('POST', '/auth/login', { body: { email: a.email, password: 'nope' } })).status === 401);
  ok('/auth/me with token', (await call('GET', '/auth/me', { token: a.token })).status === 200);
  ok('protected route without token -> 401', (await call('GET', '/articles/mine')).status === 401);

  // article lifecycle
  const catId = cats.json.data[0]._id;
  const created = await call('POST', '/articles', { token: a.token, body: { title: `Smoke test article ${stamp}`, content: '<p>This is a live smoke test article with enough content to pass validation.</p><script>alert(1)</script>', category: catId, tags: ['Smoke', 'test'], status: 'draft' } });
  ok('create draft', created.status === 201 && created.json.data.status === 'draft');
  ok('script tag sanitised', created.status === 201 && !/script/i.test(created.json.data.content));
  const art = created.json?.data;
  ok('draft hidden from public', (await call('GET', `/articles/${art.slug}`)).status === 404);
  ok('draft visible to owner', (await call('GET', `/articles/${art.slug}`, { token: a.token })).status === 200);
  ok('other user cannot edit (403)', (await call('PUT', `/articles/${art._id}`, { token: b.token, body: { title: 'Hijacked title' } })).status === 403);
  ok('other user cannot delete (403)', (await call('DELETE', `/articles/${art._id}`, { token: b.token })).status === 403);
  const pub = await call('PUT', `/articles/${art._id}`, { token: a.token, body: { status: 'published' } });
  ok('publish', pub.status === 200 && pub.json.data.status === 'published');
  const found = await call('GET', `/articles?q=${encodeURIComponent(`Smoke test article ${stamp}`)}`);
  ok('published article found via search', found.json?.data?.some((x) => x._id === art._id));
  const like = await call('POST', `/articles/${art._id}/like`, { token: b.token });
  ok('like', like.status === 200 && like.json.liked === true && like.json.likesCount === 1);
  ok('bookmark', (await call('POST', `/articles/${art._id}/bookmark`, { token: b.token })).json?.bookmarked === true);
  const cm = await call('POST', `/articles/${art.slug}/comments`, { token: b.token, body: { body: 'Great smoke test!' } });
  ok('comment', cm.status === 201);
  ok('comments list', (await call('GET', `/articles/${art.slug}/comments`)).json?.data?.length === 1);
  ok('contact form', (await call('POST', '/contact', { body: { name: 'Smoke', email: `c${stamp}@inkember.example`, subject: 'smoke', message: 'Automated smoke test message' } })).status === 201);

  // admin
  const adminLogin = process.env.SMOKE_ADMIN_EMAIL ? await call('POST', '/auth/login', { body: { email: process.env.SMOKE_ADMIN_EMAIL, password: process.env.SMOKE_ADMIN_PASSWORD } }) : null;
  ok('admin can sign in', adminLogin?.status === 200 && adminLogin.json.user.role === 'admin');
  ok('normal user blocked from admin API (403)', (await call('GET', '/admin/stats', { token: a.token })).status === 403);
  if (adminLogin?.json?.token) {
    const t = adminLogin.json.token;
    const stats = await call('GET', '/admin/stats', { token: t });
    ok('admin stats', stats.status === 200 && stats.json.totals.users >= 3 && Array.isArray(stats.json.byCategory));
    ok('admin user list', (await call('GET', '/admin/users', { token: t })).status === 200);
    ok('admin article list', (await call('GET', '/admin/articles', { token: t })).status === 200);
    ok('admin comments list', (await call('GET', '/admin/comments', { token: t })).status === 200);
    ok('admin messages list', (await call('GET', '/admin/messages', { token: t })).status === 200);
    for (const id of users) ok(`cleanup: delete smoke user ${id.slice(-6)}`, (await call('DELETE', `/admin/users/${id}`, { token: t })).status === 200);
    ok('cleanup: article removed with its author', (await call('GET', `/articles/${art.slug}`)).status === 404);
  }

  // frontend
  if (WEB) {
    for (const p of ['/', '/articles', '/articles/some-deep-link']) {
      const r = await fetch(`${WEB}${p}`, { signal: AbortSignal.timeout(30000) });
      const html = await r.text();
      ok(`frontend serves the app at ${p}`, html.includes('id="root"') && html.includes('Ink'), `HTTP ${r.status}`);
    }
  }
  console.log(`SMOKE_DONE failures=${failures}`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.log(`FAIL unexpected error: ${e.stack}`); console.log('SMOKE_DONE failures=999'); process.exit(1); });
