// Load the authoritative database snapshot after reading the current GitHub SHA.
// A conflicting write retries with a fresh snapshot.
export async function publishSnapshot(loadEntries, token, fetchImpl = fetch) {
  if (!token) return false;
  const url = "https://api.github.com/repos/katriats/pulm/contents/rsvps.json";
  const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "pulm-rsvp" };
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const current = await fetchImpl(url + "?ref=rsvp-data", { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!current.ok) return false;
      const file = await current.json();
      if (file.encoding !== "base64" || typeof file.sha !== "string") return false;
      const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, "")), c => c.charCodeAt(0));
      const previous = JSON.parse(new TextDecoder().decode(bytes));
      if (!Array.isArray(previous) || previous.some(entry => !entry.id)) return false;
      const entries = await loadEntries();
      const content = JSON.stringify(entries, null, 2) + "\n";
      if (JSON.stringify(previous) === JSON.stringify(entries)) return true;
      let binary = "";
      for (const byte of new TextEncoder().encode(content)) binary += String.fromCharCode(byte);
      const result = await fetchImpl(url, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000), body: JSON.stringify({ message: "Uuenda pulmakutse vastuseid",
          branch: "rsvp-data", sha: file.sha, content: btoa(binary) }) });
      if (result.ok) return true;
      if (result.status !== 409 && result.status !== 422) return false;
    }
  } catch { return false; }
  return false;
}
