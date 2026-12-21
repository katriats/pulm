import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRsvp, mergeRsvp, saveRsvp } from '../scripts/save-public-rsvp.mjs';

const fence = String.fromCharCode(96).repeat(3);
const makeIssue = (number = 10, extra = {}) => ({
  title: '[Pulmakutse RSVP] Külalisena soovin vastata',
  body: '<!-- pulmakutse-rsvp-v1 -->\n' + fence + 'json\n' +
    JSON.stringify({ name: 'Õie Test', attendance: 'yes', publicConsent: true, ...extra }) + '\n' + fence,
  user: { login: 'testguest', type: 'User' }, number, created_at: '2026-12-21T12:00:00Z'
});

test('avalik nõusolek ja sisend on kohustuslikud', () => {
  assert.equal(parseRsvp(makeIssue()).name, 'Õie Test');
  assert.equal(parseRsvp(makeIssue(10, { publicConsent: false })), null);
  assert.equal(parseRsvp(makeIssue(10, { attendance: 'invalid' })), null);
  assert.equal(parseRsvp({ ...makeIssue(), body: 'vigane' }), null);
  assert.equal(parseRsvp({ ...makeIssue(), user: { type: 'Bot', login: 'bot' } }), null);
});

test('uuem vastus asendab sama GitHubi konto varasema vastuse', () => {
  const first = parseRsvp(makeIssue(10));
  const later = parseRsvp(makeIssue(11, { attendance: 'no' }));
  const records = mergeRsvp([first], later);
  assert.equal(records.length, 1);
  assert.equal(records[0].attendance, 'no');
  assert.equal(mergeRsvp(records, first), records);
});

test('GitHubi salvestus loob haru ja kordab konflikti järel', async () => {
  let branch = false;
  let records = [];
  let sha;
  let writes = 0;
  const response = (body, status = 200) => Response.json(body, { status });
  const fetchImpl = async (url, options) => {
    const route = new URL(url).pathname.replace('/repos/katriats/pulm', '');
    if (route === '/git/ref/heads/rsvp-data') return branch ? response({}) : response({}, 404);
    if (route === '/git/ref/heads/main') return response({ object: { sha: 'main' } });
    if (route === '/git/refs') { branch = true; return response({}, 201); }
    if (route === '/contents/rsvps.json' && !options.method) {
      return sha ? response({ sha, encoding: 'base64', content: Buffer.from(JSON.stringify(records)).toString('base64') }) : response({}, 404);
    }
    if (route === '/contents/rsvps.json' && options.method === 'PUT') {
      writes++;
      if (writes === 1) return response({}, 409);
      const body = JSON.parse(options.body);
      records = JSON.parse(Buffer.from(body.content, 'base64').toString('utf8'));
      sha = 'saved';
      return response({});
    }
    throw new Error('Ootamatu päring');
  };
  assert.equal(await saveRsvp({ issue: makeIssue(), repository: 'katriats/pulm', token: 'test', fetchImpl }), true);
  assert.equal(records[0].name, 'Õie Test');
  assert.equal(writes, 2);
});
