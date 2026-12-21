// Notify only after a new attending response has been saved.
export async function notifyAttending({ id, name, companionName, attendance }, config, fetchImpl = fetch) {
  if (attendance !== "yes" || !config.url || !config.secret) return "skipped";
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.url)) return "failed";
  try {
    const response = await fetchImpl(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ secret: config.secret, id, name, companionName: companionName || "" })
    });
    if (!response.ok) return "failed";
    const result = await response.json();
    return result.ok === true ? "sent" : "failed";
  } catch { return "failed"; }
}
