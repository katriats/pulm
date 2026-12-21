export function createGithubStore({ repo, token, branch = 'rsvp-data', fetchImpl = fetch }) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '') || !token || !/^rsvp-data(?:-[\w-]+)?$/.test(branch)) {
    throw new Error('GitHubi hoidla seadistus on puudulik.');
  }
  const base = 'https://api.github.com/repos/' + repo;
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const call = (suffix = '', options = {}) => fetchImpl(base + suffix, {
    ...options,
    headers: { ...headers, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
    cache: 'no-store'
  });
  const requirePrivate = async () => {
    const response = await call();
    if (!response.ok) throw new Error('GitHubi hoidla kontroll ebaõnnestus.');
    const repository = await response.json();
    if (repository.private !== true || repository.default_branch === branch) {
      throw new Error('GitHubi hoidla peab olema privaatne ja andmeharu eraldi.');
    }
  };
  const readFile = async () => {
    const response = await call('/contents/rsvps.json?ref=' + encodeURIComponent(branch));
    if (response.status === 404) return { records: [], sha: undefined };
    if (!response.ok) throw new Error('Andmefaili lugemine ebaõnnestus.');
    let file = await response.json();
    if (file.encoding !== 'base64') {
      const blob = await call('/git/blobs/' + encodeURIComponent(file.sha));
      if (!blob.ok) throw new Error('Andmefaili lugemine ebaõnnestus.');
      file = { ...file, ...(await blob.json()) };
    }
    const records = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    if (!Array.isArray(records)) throw new Error('Vigane andmefail.');
    return { records, sha: file.sha };
  };
  const ensureBranch = async () => {
    const ref = await call('/git/ref/heads/' + encodeURIComponent(branch));
    if (ref.ok) return;
    if (ref.status !== 404) throw new Error('Andmeharu kontroll ebaõnnestus.');
    const repository = await call();
    if (!repository.ok) throw new Error('Hoidla lugemine ebaõnnestus.');
    const { default_branch: source } = await repository.json();
    const mainRef = await call('/git/ref/heads/' + encodeURIComponent(source));
    if (!mainRef.ok) throw new Error('Algusharu puudub.');
    const sha = (await mainRef.json()).object.sha;
    const created = await call('/git/refs', {
      method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + branch, sha })
    });
    if (!created.ok && created.status !== 422) throw new Error('Andmeharu loomine ebaõnnestus.');
  };
  return {
    async read() {
      await requirePrivate();
      return (await readFile()).records;
    },
    async append(record) {
      await requirePrivate();
      await ensureBranch();
      for (let attempt = 0; attempt < 5; attempt++) {
        const { records, sha } = await readFile();
        if (records.some(item => item.requestId === record.requestId)) return;
        records.push(record);
        await requirePrivate();
        const response = await call('/contents/rsvps.json', {
          method: 'PUT',
          body: JSON.stringify({
            message: 'Salvesta pulmakutse vastus',
            branch,
            sha,
            content: Buffer.from(JSON.stringify(records, null, 2) + '\n').toString('base64')
          })
        });
        if (response.ok) return;
        if (![409, 422].includes(response.status)) throw new Error('GitHubi salvestus ebaõnnestus.');
      }
      throw new Error('Andmefail muutus samaaegselt. Proovi uuesti.');
    }
  };
}
