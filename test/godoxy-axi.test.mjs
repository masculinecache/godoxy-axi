import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

const root = new URL('..', import.meta.url).pathname;
const cli = join(root, 'bin/godoxy-axi');

const routes = [
  { alias: 'netdata', scheme: 'http', host: '127.0.0.1', port: { proxy: 19999 }, purl: 'http://127.0.0.1:19999', middlewares: ['oidc'], health: { status: 'healthy', latency: 1.4, uptime: 120 } },
  { alias: 'whoami', scheme: 'http', host: 'whoami', port: { proxy: 80 }, purl: 'http://whoami:80', container: { container_name: 'whoami', state: 'running' } },
  { alias: 'hidden', purl: 'http://hidden:80', container: { container_name: 'hidden', is_excluded: true } },
];
const containers = [
  { name: '/whoami', state: 'running', image: 'traefik/whoami@sha256:abc' },
  { name: '/db', state: 'exited', image: 'postgres:16' },
];
const configYml = `entrypoint:
  middlewares:
    - use: CloudflareRealIP
    - use: redirectHTTP
acl:
  default: allow
  allow:
    - ip:10.0.0.0/8
autocert:
  provider: cloudflare
  domains:
    - "*.example.com"
`;

const requests = [];
let server;
let apiUrl;

before(async () => {
  server = createServer((req, res) => {
    requests.push(`${req.method} ${req.url}`);
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/api/v1/route/list') return res.end(JSON.stringify(routes));
    if (url.pathname === '/api/v1/docker/containers') return res.end(JSON.stringify(containers));
    if (url.pathname === '/api/v1/file/content') return res.end(configYml);
    res.statusCode = 404;
    res.end('not found');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  apiUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

function run(args, env = {}) {
  return new Promise((resolve) => {
    execFile(process.execPath, [cli, ...args], { env: { ...process.env, GODOXY_API_URL: apiUrl, ...env } }, (err, stdout) => {
      resolve({ code: err ? err.code : 0, stdout });
    });
  });
}

test('overview counts active routes and surfaces excluded ones', async () => {
  const { code, stdout } = await run([]);
  assert.equal(code, 0);
  assert.match(stdout, /routes: 2 \(1 hostapps, 1 docker, 1 excluded\)/);
  assert.match(stdout, /middlewares: 2/);
  assert.match(stdout, /acl: 1 allow \/ 0 deny/);
});

test('routes filters by source', async () => {
  const { stdout } = await run(['routes', '--source', 'docker']);
  assert.match(stdout, /routes\[1\]\{name,target,middlewares,source\}:/);
  assert.match(stdout, /whoami,"http:\/\/whoami:80",-,docker/);
});

test('route shows detail with health', async () => {
  const { stdout } = await run(['route', 'netdata']);
  assert.match(stdout, /name: netdata/);
  assert.match(stdout, /health: healthy/);
  assert.match(stdout, /latency: 1ms/);
});

test('missing route is a NOT_FOUND error', async () => {
  const { code, stdout } = await run(['route', 'nope']);
  assert.equal(code, 1);
  assert.match(stdout, /code: NOT_FOUND/);
});

test('containers join route targets', async () => {
  const { stdout } = await run(['containers']);
  assert.match(stdout, /whoami,running,traefik\/whoami,"http:\/\/whoami:80"/);
  assert.match(stdout, /db,exited,"postgres:16",-/);
});

test('acl and config parse config.yml', async () => {
  const acl = await run(['acl']);
  assert.match(acl.stdout, /allow\[1\]\{entry\}:\n  "ip:10.0.0.0\/8"/);
  assert.match(acl.stdout, /deny\[0\]\{entry\}:/);
  const cfg = await run(['config']);
  assert.match(cfg.stdout, /autocert: cloudflare \(1 domains\)/);
  assert.match(cfg.stdout, /CloudflareRealIP/);
});

test('unknown command and flag are usage errors (exit 2)', async () => {
  assert.equal((await run(['bogus'])).code, 2);
  assert.equal((await run(['routes', '--bogus'])).code, 2);
});

test('unreachable API reports API_UNREACHABLE', async () => {
  const { code, stdout } = await run(['routes'], { GODOXY_API_URL: 'http://127.0.0.1:1' });
  assert.equal(code, 1);
  assert.match(stdout, /code: API_UNREACHABLE/);
});

test('CLI only issues GET requests (read-only)', () => {
  assert.ok(requests.length > 0);
  assert.ok(requests.every((r) => r.startsWith('GET ')));
});
