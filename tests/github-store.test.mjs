import test from 'node:test';
import assert from 'node:assert/strict';
import { createGithubStore } from '../server/github-store.mjs';

test('GitHubi salvestus kasutab privaatset andmeharu ja kordab konflikti järel', async () => {
  let isPrivate = true;
  let branch = false;
  let records = [];
  let sha;
  let conflict = true;
  let writes = 0;
  const response = (body, status = 200) => Response.json(body, { status });
  const fetchImpl = async (url, options) => {
    const route = new URL(url).pathname.replace('/repos/katriats/pulm', '');
    if (!route) return response({ private: isPrivate, default_branch: 'main' });
    if (route === '/git/ref/heads/rsvp-data') return branch ? response({ object: { sha: 'branch' } }) : response({}, 404);
    if (route === '/git/ref/heads/main') return response({ object: { sha: 'main' } });
    if (route === '/git/refs') {
      assert.equal(JSON.parse(options.body).ref, 'refs/heads/rsvp-data');
      branch = true;
      return response({}, 201);
    }
    if (route === '/contents/rsvps.json' && !options.method) {
      return sha ? response({ sha, encoding: 'base64', content: Buffer.from(JSON.stringify(records)).toString('base64') }) : response({}, 404);
    }
    if (route === '/contents/rsvps.json' && options.method === 'PUT') {
      writes++;
      const body = JSON.parse(options.body);
      assert.equal(body.branch, 'rsvp-data');
      if (conflict) {
        conflict = false;
        records = [{ requestId: 'other' }];
        sha = 'other-sha';
        return response({}, 409);
      }
      assert.equal(body.sha, sha);
      records = JSON.parse(Buffer.from(body.content, 'base64').toString('utf8'));
      sha = 'updated';
      return response({}, 200);
    }
    throw new Error('Ootamatu päring');
  };
  const store = createGithubStore({ repo: 'katriats/pulm', token: 'test', fetchImpl });
  await store.append({ requestId: 'test', name: 'Õie' });
  assert.equal(writes, 2);
  assert.equal((await store.read()).length, 2);
  await store.append({ requestId: 'test', name: 'Õie' });
  assert.equal(writes, 2);
  isPrivate = false;
  await assert.rejects(store.append({ requestId: 'new' }), /privaatne/);
  await assert.rejects(store.read(), /privaatne/);
  assert.equal(writes, 2);
});
