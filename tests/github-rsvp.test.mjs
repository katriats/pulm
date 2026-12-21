import test from 'node:test';
import assert from 'node:assert/strict';
import { publishRsvp } from '../receiver/lib/github-rsvp.mjs';

test('salvestab nime ja kaaslase kohe andmeharusse ning kordab konflikti järel', async () => {
  const entry = { id: 'one', name: 'Õie', companionName: 'Mari', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' };
  const existing = [{ id: 'old', name: 'Jüri', attendance: 'no', submittedAt: '2026-12-01T10:00:00Z' }];
  let puts = 0;
  let saved;
  const fetchImpl = async (url, options) => {
    assert.match(url, /\/repos\/katriats\/pulm\/contents\/rsvps\.json/);
    if (!options.method) {
      assert.match(url, /ref=rsvp-data/);
      return Response.json({ encoding: 'base64', sha: 'abc', content: Buffer.from(JSON.stringify(existing)).toString('base64') });
    }
    const body = JSON.parse(options.body);
    assert.equal(body.branch, 'rsvp-data');
    if (++puts === 1) return new Response(null, { status: 409 });
    saved = JSON.parse(Buffer.from(body.content, 'base64').toString('utf8'));
    return new Response(null, { status: 200 });
  };
  assert.equal(await publishRsvp(entry, 'test', fetchImpl), true);
  assert.equal(puts, 2);
  assert.deepEqual(saved, [...existing, entry]);
});

test('olemasolevat vastust ei dubleeri ja tõrge jätab varusünkroonimise võimaluse', async () => {
  const entry = { id: 'one', name: 'Õie' };
  const fetchImpl = async () => Response.json({ encoding: 'base64', sha: 'abc', content: Buffer.from(JSON.stringify([entry])).toString('base64') });
  assert.equal(await publishRsvp(entry, 'test', fetchImpl), true);
  assert.equal(await publishRsvp(entry, '', fetchImpl), false);
  assert.equal(await publishRsvp(entry, 'test', async () => { throw Error(); }), false);
});
