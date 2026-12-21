import { pathToFileURL } from 'node:url';

export const sourceUrl = 'https://pulm-rsvp-2027.stoutdart257.chatgpt.site/api/rsvps';
export function validateResponses(payload) {
  if (!Array.isArray(payload?.responses)) throw new Error('Vigane vastuste loend.');
  const ids = new Set();
  return payload.responses.map(item => {
    if (!item || typeof item.id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(item.id) ||
        ids.has(item.id) || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 100 ||
        /[\u0000-\u001f]/.test(item.name) || !['yes', 'no'].includes(item.attendance) ||
        (item.companionName != null && (typeof item.companionName !== 'string' || item.companionName.length > 100 || /[\u0000-\u001f]/.test(item.companionName))) ||
        typeof item.submittedAt !== 'string' || !Number.isFinite(Date.parse(item.submittedAt))) {
      throw new Error('Vigane vastus.');
    }
    ids.add(item.id);
    return { id: item.id, name: item.name, ...(item.companionName ? { companionName: item.companionName } : {}), attendance: item.attendance, submittedAt: item.submittedAt };
  }).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id));
}

export async function syncRsvps({ repository, token, defaultBranch = 'main', fetchImpl = fetch }) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '') || !token) throw new Error('GitHubi seadistus puudub.');
  const base = 'https://api.github.com/repos/' + repository;
  const call = (suffix, options = {}) => fetchImpl(base + suffix, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.body ? { 'Content-Type': 'application/json' } : {})
    },
    cache: 'no-store'
  });
  const branch = 'rsvp-data';
  const ref = await call('/git/ref/heads/' + branch);
  if (ref.status === 404) {
    const sourceRef = await call('/git/ref/heads/' + encodeURIComponent(defaultBranch));
    if (!sourceRef.ok) throw new Error('Algusharu puudub.');
    const sha = (await sourceRef.json()).object.sha;
    const created = await call('/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + branch, sha }) });
    if (!created.ok && created.status !== 422) throw new Error('Andmeharu loomine ebaõnnestus.');
  } else if (!ref.ok) throw new Error('Andmeharu kontroll ebaõnnestus.');

  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await call('/contents/rsvps.json?ref=' + branch);
    let sha;
    let previous;
    if (current.ok) {
      const file = await current.json();
      sha = file.sha;
      if (file.encoding !== 'base64') throw new Error('Andmefail on liiga suur.');
      previous = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
      if (!Array.isArray(previous) || previous.some(entry => !entry.id)) {
        throw new Error('Varasemad vastused vajavad käsitsi ühendamist.');
      }
    } else if (current.status !== 404) throw new Error('Andmefaili lugemine ebaõnnestus.');
    // Read the database after the GitHub SHA so retries include recent edits and deletions.
    const source = await fetchImpl(sourceUrl, { cache: 'no-store' });
    if (!source.ok) throw new Error('Vastuvõtuteenuse lugemine ebaõnnestus.');
    const responses = validateResponses(await source.json());
    if (previous && JSON.stringify(previous) === JSON.stringify(responses)) return responses.length;
    const result = await call('/contents/rsvps.json', {
      method: 'PUT',
      body: JSON.stringify({
        message: 'Sünkrooni pulmakutse vastused', branch, sha,
        content: Buffer.from(JSON.stringify(responses, null, 2) + '\n').toString('base64')
      })
    });
    if (result.ok) return responses.length;
    if (![409, 422].includes(result.status)) throw new Error('GitHubi salvestus ebaõnnestus.');
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 800));
  }
  throw new Error('Sünkroonimise konflikt.');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const count = await syncRsvps({ repository: process.env.GITHUB_REPOSITORY, token: process.env.GH_TOKEN,
    defaultBranch: process.env.GITHUB_REF_NAME || 'main' });
  console.log('Sünkroonitud vastuseid: ' + count);
}
