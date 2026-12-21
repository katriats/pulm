import test from 'node:test';
import assert from 'node:assert/strict';
import { publishSnapshot } from '../receiver/lib/github-rsvp.mjs';

test('uuendab andmeharu pärast konflikti värske seisuga', async () => {
  const entry = { id: 'one', name: 'Õie', companionName: 'Mari', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' };
  const existing = [{ id: 'old', name: 'Jüri' }];
  let puts = 0, loads = 0, saved;
  const fetchImpl = async (url, options) => {
    assert.ok(url.includes("/repos/katriats/pulm/contents/rsvps.json"));
    if (!options.method) return Response.json({ encoding: 'base64', sha: 'abc', content: Buffer.from(JSON.stringify(existing)).toString('base64') });
    const body = JSON.parse(options.body);
    assert.equal(body.branch, 'rsvp-data');
    if (++puts === 1) return new Response(null, { status: 409 });
    saved = JSON.parse(Buffer.from(body.content, 'base64').toString('utf8'));
    return new Response(null, { status: 200 });
  };
  assert.equal(await publishSnapshot(async () => { loads++; return [entry]; }, 'test', fetchImpl), true);
  assert.equal(puts, 2);
  assert.equal(loads, 2);
  assert.deepEqual(saved, [entry]);
});

test('kustutamine eemaldab kirje ja tõrge jätab varusünkroonimise võimaluse', async () => {
  const previous = [{ id: 'one', name: 'Õie' }];
  let saved;
  const fetchImpl = async (url, options) => {
    if (!options.method) return Response.json({ encoding: 'base64', sha: 'abc', content: Buffer.from(JSON.stringify(previous)).toString('base64') });
    saved = JSON.parse(Buffer.from(JSON.parse(options.body).content, 'base64').toString('utf8'));
    return new Response(null, { status: 200 });
  };
  assert.equal(await publishSnapshot(async () => [], 'test', fetchImpl), true);
  assert.deepEqual(saved, []);
  assert.equal(await publishSnapshot(async () => [], '', fetchImpl), false);
  assert.equal(await publishSnapshot(async () => [], 'test', async () => { throw Error(); }), false);
});
