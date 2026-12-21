import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { validateResponses, syncRsvps, sourceUrl } from '../scripts/sync-rsvps.mjs';

test('kontrollib avalikke vastuseid ja eemaldab üleliigsed väljad', () => {
  const entry = { id: randomUUID(), name: 'Õie Test', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' };
  assert.deepEqual(validateResponses({ responses: [{ ...entry, extra: 'ignored' }] }), [entry]);
  assert.throws(() => validateResponses({ responses: [entry, entry] }));
  assert.throws(() => validateResponses({ responses: [{ ...entry, attendance: 'other' }] }));
});

test('sünkroonib JSON-faili ja väldib tarbetut kirjutamist', async () => {
  const entry = { id: randomUUID(), name: 'Õie Test', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' };
  let saved;
  let writes = 0;
  const response = (data, status = 200) => Response.json(data, { status });
  const fetchImpl = async (url, options) => {
    if (url === sourceUrl) return response({ responses: [entry] });
    const route = new URL(url).pathname.replace('/repos/katriats/pulm', '');
    if (route === '/git/ref/heads/rsvp-data') return response({});
    if (route === '/contents/rsvps.json' && !options.method) {
      return saved ? response({ sha: 'sha', encoding: 'base64', content: Buffer.from(JSON.stringify(saved, null, 2) + '\n').toString('base64') }) : response({}, 404);
    }
    if (route === '/contents/rsvps.json' && options.method === 'PUT') {
      writes++;
      saved = JSON.parse(Buffer.from(JSON.parse(options.body).content, 'base64').toString());
      return response({});
    }
    throw new Error('Ootamatu päring');
  };
  const options = { repository: 'katriats/pulm', token: 'test', fetchImpl };
  assert.equal(await syncRsvps(options), 1);
  assert.equal(await syncRsvps(options), 1);
  assert.equal(writes, 1);
  assert.deepEqual(saved, [entry]);
});

test('säilitab kaaslase nime ja kontrollib selle pikkust', () => {
  const entry = { id: randomUUID(), name: 'Õie Test', companionName: 'Mari Test', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' };
  assert.deepEqual(validateResponses({ responses: [entry] }), [entry]);
  assert.throws(() => validateResponses({ responses: [{ ...entry, companionName: 'x'.repeat(101) }] }));
});

test('sünkroonimine eemaldab andmebaasist kustutatud kirje', async () => {
  const old = [{ id: randomUUID(), name: 'Õie Test', attendance: 'yes', submittedAt: '2027-01-01T10:00:00Z' }];
  let saved;
  const fetchImpl = async (url, options) => {
    if (url === sourceUrl) return Response.json({ responses: [] });
    if (url.includes('/git/ref/heads/')) return Response.json({});
    if (!options.method) return Response.json({ sha: 'sha', encoding: 'base64', content: Buffer.from(JSON.stringify(old)).toString('base64') });
    saved = JSON.parse(Buffer.from(JSON.parse(options.body).content, 'base64').toString('utf8'));
    return Response.json({});
  };
  assert.equal(await syncRsvps({ repository: 'katriats/pulm', token: 'test', fetchImpl }), 0);
  assert.deepEqual(saved, []);
});
