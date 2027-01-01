import http from 'node:http';
import { readFile, mkdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tests } from './public/catalog.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const preview = process.env.PULSO_PAGES_PREVIEW === '1';
const publicDir = path.join(root, preview ? 'dist' : 'public');
const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const rankingFile = path.join(dataDir, 'rankings.json');
const testIds = new Set(tests.map(test => test.id));
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/catalog.js', ['catalog.js', 'text/javascript; charset=utf-8']],
  ['/games.js', ['games.js', 'text/javascript; charset=utf-8']],
  ['/iq-bank.js', ['iq-bank.js', 'text/javascript; charset=utf-8']],
  ['/iq-game.js', ['iq-game.js', 'text/javascript; charset=utf-8']],
  ['/visuals.js', ['visuals.js', 'text/javascript; charset=utf-8']],
  ['/pwa.js', ['pwa.js', 'text/javascript; charset=utf-8']],
  ['/runtime-config.js', ['runtime-config.js', 'text/javascript; charset=utf-8']],
  ['/sw.js', ['sw.js', 'text/javascript; charset=utf-8']],
  ['/manifest.webmanifest', ['manifest.webmanifest', 'application/manifest+json']],
  ['/favicon.svg', ['favicon.svg', 'image/svg+xml']],
  ...['icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png'].map(name =>
    ['/icons/' + name, ['icons/' + name, 'image/png']])
]);
let entries = [];
try { entries = JSON.parse(await readFile(rankingFile, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
let writes = Promise.resolve();

function send(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function persist() {
  const snapshot = JSON.stringify(entries);
  writes = writes.catch(() => {}).then(async () => {
    await mkdir(dataDir, { recursive: true });
    const temporary = rankingFile + '.tmp';
    await writeFile(temporary, snapshot, 'utf8');
    await rename(temporary, rankingFile);
  });
  return writes;
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 4096) throw new Error('Solicitud demasiado grande');
  }
  return JSON.parse(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (preview && url.pathname === '/') {
      res.writeHead(302, { Location: '/pulso-lab/' });
      return res.end();
    }
    if (preview && !url.pathname.startsWith('/pulso-lab/')) return send(res, 404, { error: 'Página no encontrada.' });
    const filePath = preview ? '/' + url.pathname.slice('/pulso-lab/'.length) : url.pathname;
    if (url.pathname === '/api/iq-reference' && req.method === 'GET') {
      const test = url.searchParams.get('test');
      if (!['ci-rapido', 'ci-completo'].includes(test)) return send(res, 400, { error: 'Prueba no válida.' });
      const latest = new Map();
      for (const entry of entries) {
        if (entry.test === test) latest.set(entry.nickname.toLocaleLowerCase('es'), entry.score);
      }
      const scores = [...latest.values()];
      const n = scores.length;
      if (n < 100) return send(res, 200, { n, available: false });
      const mean = scores.reduce((sum, score) => sum + score, 0) / n;
      const sd = Math.sqrt(scores.reduce((sum, score) => sum + (score - mean) ** 2, 0) / (n - 1));
      return send(res, 200, { n, available: sd > 0, mean, sd, updated: new Date().toISOString() });
    }
    if (url.pathname === '/api/rankings' && req.method === 'GET') {
      const test = url.searchParams.get('test');
      const device = url.searchParams.get('device');
      const period = url.searchParams.get('period') || 'all';
      const now = new Date();
      const cutoff = period === 'week' ? Date.now() - 7 * 86400000 : period === 'month' ? Date.now() - 30 * 86400000 : 0;
      const filtered = entries.filter(e => (!test || e.test === test) && (!device || device === 'all' || e.device === device) && Date.parse(e.date) >= cutoff);
      const definition = tests.find(t => t.id === test);
      if (definition) filtered.sort((a, b) => definition.direction === 'low' ? a.score - b.score : b.score - a.score);
      else filtered.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      return send(res, 200, { entries: filtered.slice(0, 100), total: filtered.length, updated: now.toISOString() });
    }
    if (url.pathname === '/api/rankings' && req.method === 'POST') {
      let payload;
      try { payload = await readBody(req); } catch { return send(res, 400, { error: 'Resultado no válido.' }); }
      const { test, nickname, score, device } = payload || {};
      if (!testIds.has(test) || typeof nickname !== 'string' || !/^[\p{L}\p{N} _.-]{2,24}$/u.test(nickname.trim()) ||
          typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > (['ci-rapido', 'ci-completo'].includes(test) ? 100 : 1000000) || !['mobile', 'desktop', 'other'].includes(device)) {
        return send(res, 400, { error: 'Revisa el alias y el resultado.' });
      }
      const entry = { test, nickname: nickname.trim(), score, device, date: new Date().toISOString() };
      entries.push(entry);
      try { await persist(); } catch { entries = entries.filter(e => e !== entry); return send(res, 500, { error: 'No se pudo guardar el ranking.' }); }
      return send(res, 201, { entry });
    }
    if (req.method === 'GET' && files.has(filePath)) {
      const [name, type] = files.get(filePath);
      const contents = await readFile(path.join(publicDir, name));
      res.writeHead(200, { 'Content-Type': type });
      return res.end(contents);
    }
    send(res, 404, { error: 'Página no encontrada.' });
  } catch {
    send(res, 500, { error: 'No se pudo completar la solicitud.' });
  }
});

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => console.log(`Pulso Lab disponible en http://localhost:${port}${preview ? '/pulso-lab/' : ''}`));
