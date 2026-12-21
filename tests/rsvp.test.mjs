import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createRsvpServer } from '../server/index.mjs';

test('vastused salvestuvad privaatsesse faili ja eksport nõuab võtit', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'pulm-test-'));
  const dataFile = path.join(dir, 'rsvps.json');
  const adminToken = randomUUID() + randomUUID();
  const server = createRsvpServer({ dataFile, adminToken, allowedOrigins: ['https://katriats.github.io'] });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/api/rsvps';
  const post = (body, origin = 'https://katriats.github.io') => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body)
  });
  try {
    const first = { requestId: randomUUID(), name: 'Õie Test', attendance: 'yes', note: '' };
    assert.equal((await post(first, 'https://example.com')).status, 403);
    assert.equal((await post({ ...first, name: '' })).status, 400);
    assert.equal((await fetch(url)).status, 401);
    const results = await Promise.all([
      post(first), post(first),
      post({ requestId: randomUUID(), name: 'Tõnu Test', attendance: 'no', note: '' })
    ]);
    assert.ok(results.every(r => r.status === 200));
    const records = JSON.parse(await fs.readFile(dataFile, 'utf8'));
    assert.equal(records.length, 2);
    assert.ok(records.some(r => r.name === 'Õie Test'));
    const exported = await fetch(url, { headers: { Authorization: 'Bearer ' + adminToken } });
    assert.equal(exported.status, 200);
    assert.equal((await exported.json()).length, 2);
    assert.equal((await fetch(url.replace('/api/rsvps', '/private-data/rsvps.json'))).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await fs.rm(dir, { recursive: true, force: true });
  }
});
