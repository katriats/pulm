import test from "node:test";
import assert from "node:assert/strict";
import { notifyAttending } from "../receiver/lib/rsvp-email.mjs";

const entry = { id: "123", name: "Mari", companionName: "Jüri", attendance: "yes" };
const config = { url: "https://script.google.com/macros/s/example_123/exec", secret: "test-secret" };

test("sends an attending response to the configured relay", async () => {
  let payload;
  const result = await notifyAttending(entry, config, async (url, options) => {
    assert.equal(url, config.url);
    payload = JSON.parse(options.body);
    return Response.json({ ok: true });
  });
  assert.equal(result, "sent");
  assert.deepEqual(payload, { secret: config.secret, id: "123", name: "Mari", companionName: "Jüri" });
});
test("skips declines and missing configuration", async () => {
  const never = () => { throw new Error("unexpected"); };
  assert.equal(await notifyAttending({ ...entry, attendance: "no" }, config, never), "skipped");
  assert.equal(await notifyAttending(entry, {}, never), "skipped");
});
test("handles relay errors without throwing and rejects other hosts", async () => {
  assert.equal(await notifyAttending(entry, config, async () => { throw new Error("offline"); }), "failed");
  assert.equal(await notifyAttending(entry, config, async () => Response.json({ ok: false })), "failed");
  assert.equal(await notifyAttending(entry, { ...config, url: "https://example.com" }), "failed");
});
