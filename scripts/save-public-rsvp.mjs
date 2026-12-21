import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function parseRsvp(issue) {
  if (!issue?.title?.startsWith('[Pulmakutse RSVP]') || issue.user?.type === 'Bot') return null;
  const match = /^<!-- pulmakutse-rsvp-v1 -->\s*```json\s*\n([\s\S]*)\n```\s*$/.exec(issue.body || '');
  if (!match) return null;
  let input;
  try { input = JSON.parse(match[1]); } catch { return null; }
  if (!input || typeof input !== 'object') return null;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (input.publicConsent !== true || !name || name.length > 100 ||
      /[\u0000-\u001f]/.test(name) || !['yes', 'no'].includes(input.attendance) ||
      !Number.isSafeInteger(issue.number) || !/^[a-z0-9-]+(?:\[bot\])?$/i.test(issue.user?.login || '') ||
      !Number.isFinite(Date.parse(issue.created_at))) return null;
  return { name, attendance: input.attendance, githubLogin: issue.user.login, issueNumber: issue.number, submittedAt: issue.created_at };
}

export function mergeRsvp(records, entry) {
  if (!Array.isArray(records)) throw new Error('Vigane andmefail.');
  const existing = records.find(r => r.githubLogin.toLowerCase() === entry.githubLogin.toLowerCase());
  if (existing && existing.issueNumber >= entry.issueNumber) return records;
  return [...records.filter(r => r.githubLogin.toLowerCase() !== entry.githubLogin.toLowerCase()), entry];
}

export async function saveRsvp({ issue, repository, token, defaultBranch = 'main', fetchImpl = fetch }) {
  const entry = parseRsvp(issue);
  if (!entry) return false;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '') || !token) throw new Error('Puuduv GitHubi seadistus.');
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
    const source = await call('/git/ref/heads/' + encodeURIComponent(defaultBranch));
    if (!source.ok) throw new Error('Algusharu lugemine ebaõnnestus.');
    const sha = (await source.json()).object.sha;
    const created = await call('/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + branch, sha }) });
    if (!created.ok && created.status !== 422) throw new Error('Andmeharu loomine ebaõnnestus.');
  } else if (!ref.ok) throw new Error('Andmeharu kontroll ebaõnnestus.');

  for (let attempt = 0; attempt < 12; attempt++) {
    const current = await call('/contents/rsvps.json?ref=' + branch);
    let records = [];
    let sha;
    if (current.ok) {
      const file = await current.json();
      sha = file.sha;
      if (file.encoding !== 'base64') throw new Error('Andmefail on liiga suur.');
      records = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    } else if (current.status !== 404) throw new Error('Andmefaili lugemine ebaõnnestus.');
    const updated = mergeRsvp(records, entry);
    if (updated === records) return true;
    const result = await call('/contents/rsvps.json', {
      method: 'PUT',
      body: JSON.stringify({
        message: 'Salvesta pulmakutse vastus',
        branch, sha,
        content: Buffer.from(JSON.stringify(updated, null, 2) + '\n').toString('base64')
      })
    });
    if (result.ok) return true;
    if (![409, 422].includes(result.status)) throw new Error('Andmefaili salvestamine ebaõnnestus.');
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 800));
  }
  throw new Error('Samaaegsete muudatuste tõttu salvestamine ebaõnnestus.');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const saved = await saveRsvp({
    issue: event.issue, repository: process.env.GITHUB_REPOSITORY,
    token: process.env.GH_TOKEN, defaultBranch: event.repository.default_branch
  });
  console.log(saved ? 'Vastus salvestatud.' : 'Vormingule mittevastavat vastust ei salvestatud.');
}
