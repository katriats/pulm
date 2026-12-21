import http from 'node:http';
import { createGithubStore } from './github-store.mjs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, timingSafeEqual, createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'docs');
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.ics': 'text/calendar; charset=utf-8'
};
const digest = value => createHash('sha256').update(value).digest();

export function createRsvpServer({
  dataFile = path.join(root, 'private-data', 'rsvps.json'),
  store = null,
  adminToken = '',
  allowedOrigins = ['https://katriats.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000']
} = {}) {
  let writes = Promise.resolve();
  const limits = new Map();
  const reply = (res, code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  const readLocalRecords = async () => {
    try {
      const records = JSON.parse(await fs.readFile(dataFile, 'utf8'));
      if (!Array.isArray(records)) throw new Error('Vigane andmefail');
      return records;
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  };
  const readRecords = () => store ? store.read() : readLocalRecords();
  const save = record => {
    const operation = writes.then(async () => {
      const entry = { id: randomUUID(), ...record, receivedAt: new Date().toISOString() };
      if (store) return store.append(entry);
      const records = await readLocalRecords();
      if (records.some(item => item.requestId === record.requestId)) return;
      records.push(entry);
      await fs.mkdir(path.dirname(dataFile), { recursive: true, mode: 0o700 });
      const temporary = dataFile + '.' + randomUUID() + '.tmp';
      try {
        await fs.writeFile(temporary, JSON.stringify(records, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
        await fs.rename(temporary, dataFile);
      } finally {
        await fs.unlink(temporary).catch(() => {});
      }
    });
    writes = operation.catch(() => {});
    return operation;
  };

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/api/rsvps') {
        const origin = req.headers.origin;
        if (origin && !allowedOrigins.includes(origin)) return reply(res, 403, { error: 'Päritolu pole lubatud.' });
        if (origin) {
          res.setHeader('Access-Control-Allow-Origin', origin);
          res.setHeader('Vary', 'Origin');
        }
        if (req.method === 'OPTIONS') {
          res.writeHead(204, {
            'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Max-Age': '600'
          });
          return res.end();
        }
        if (req.method === 'GET') {
          const supplied = req.headers.authorization || '';
          if (adminToken.length < 32 || !timingSafeEqual(digest(supplied), digest('Bearer ' + adminToken))) {
            return reply(res, 401, { error: 'Ligipääs puudub.' });
          }
          await writes;
          const records = await readRecords();
          res.setHeader('Content-Disposition', 'attachment; filename="rsvps.json"');
          return reply(res, 200, records);
        }
        if (req.method !== 'POST') return reply(res, 405, { error: 'Meetod pole lubatud.' });
        const key = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        for (const [k, item] of limits) if (now - item.start > 60000) limits.delete(k);
        const limit = limits.get(key) || { start: now, count: 0 };
        limit.count++;
        if (limits.size > 10000) return reply(res, 429, { error: 'Proovi hiljem uuesti.' });
        limits.set(key, limit);
        if (limit.count > 60) return reply(res, 429, { error: 'Proovi hiljem uuesti.' });
        if ((req.headers['content-type'] || '').split(';')[0].trim() !== 'application/json') {
          return reply(res, 415, { error: 'Vigane andmevorming.' });
        }
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 8192) return reply(res, 413, { error: 'Vastus on liiga pikk.' });
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return reply(res, 400, { error: 'Vigane vastus.' }); }
        const name = typeof input?.name === 'string' ? input.name.trim() : '';
        const note = typeof input?.note === 'string' ? input.note.trim() : '';
        const attendance = input?.attendance;
        const requestId = input?.requestId;
        if (!name || name.length > 100 || note.length > 500 ||
            /[\u0000-\u001f]/.test(name) ||
            !['yes', 'no'].includes(attendance) ||
            typeof requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
          return reply(res, 400, { error: 'Kontrolli nime ja osalemisvalikut.' });
        }
        await save({ requestId, name, attendance, note });
        return reply(res, 200, { ok: true });
      }
      if (!['GET', 'HEAD'].includes(req.method)) return reply(res, 405, { error: 'Meetod pole lubatud.' });
      const relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const file = path.resolve(publicDir, '.' + relative);
      if (!file.startsWith(publicDir + path.sep) || !types[path.extname(file)]) return reply(res, 404, { error: 'Faili ei leitud.' });
      let bytes;
      try { bytes = await fs.readFile(file); } catch { return reply(res, 404, { error: 'Faili ei leitud.' }); }
      res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch {
      if (!res.headersSent) reply(res, 500, { error: 'Salvestamine ebaõnnestus. Proovi uuesti.' });
      else res.end();
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (Boolean(process.env.RSVP_GITHUB_REPO) !== Boolean(process.env.RSVP_GITHUB_TOKEN)) {
    console.error('Määra nii RSVP_GITHUB_REPO kui ka RSVP_GITHUB_TOKEN.');
    process.exit(1);
  }
  const options = {
    dataFile: process.env.RSVP_DATA_FILE ? path.resolve(process.env.RSVP_DATA_FILE) : undefined,
    adminToken: process.env.RSVP_ADMIN_TOKEN || '',
    store: process.env.RSVP_GITHUB_REPO ? createGithubStore({
      repo: process.env.RSVP_GITHUB_REPO,
      token: process.env.RSVP_GITHUB_TOKEN,
      branch: process.env.RSVP_GITHUB_BRANCH || 'rsvp-data'
    }) : null,
    allowedOrigins: process.env.RSVP_ALLOWED_ORIGINS?.split(',').map(s => s.trim()).filter(Boolean)
  };
  if (options.adminToken.length < 32) {
    console.error('Määra RSVP_ADMIN_TOKEN vähemalt 32 märgi pikkuse juhusliku väärtusena.');
    process.exit(1);
  }
  const server = createRsvpServer(options);
  server.listen(Number(process.env.PORT || 8000), process.env.HOST || '127.0.0.1', () => {
    console.log('Pulmakutse server kuulab porti ' + server.address().port);
  });
}
