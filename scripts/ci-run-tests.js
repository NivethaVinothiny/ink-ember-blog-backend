/**
 * Runs the full Jest suite, prints the result, then idles on $PORT so hosts that require an
 * open port (e.g. a free Render web service) keep the logs available.
 * Usage: TEST_MONGODB_URI=<uri to a database whose name contains "test"> node scripts/ci-run-tests.js
 */
const { spawnSync } = require('child_process');
const http = require('http');

const r = spawnSync('npx', ['jest', '--runInBand', '--forceExit', '--verbose'], { stdio: 'inherit', env: process.env });
console.log(`TESTS_DONE exit_code=${r.status}`);
if (process.env.LIVE_API_URL) spawnSync('node', ['scripts/live-smoke.js'], { stdio: 'inherit', env: process.env });
http.createServer((_q, s) => s.end(`tests finished with exit code ${r.status}`)).listen(process.env.PORT || 3000);
