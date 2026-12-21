import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../receiver/google-apps-script/Code.gs", import.meta.url), "utf8");

test("Google relay rejects invalid requests and sends once for a valid ID", () => {
  const values = new Map([["RSVP_RELAY_SECRET", "s".repeat(32)], ["RSVP_EMAIL_TO", "test@example.com"]]);
  const sent = [];
  const props = { getProperty: key => values.get(key), setProperty: (key, value) => values.set(key, value) };
  const ctx = {
    PropertiesService: { getScriptProperties: () => props },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: text => ({ setMimeType: () => text }) },
    MailApp: { sendEmail: mail => sent.push(mail) }
  };
  vm.runInNewContext(code, ctx);
  const post = input => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(input) } }));
  const input = { secret: "s".repeat(32), id: "12345678-1234-4123-8123-123456789abc", name: "Mari", companionName: "Jüri" };
  assert.equal(post({ ...input, secret: "wrong" }).ok, false);
  assert.equal(post(input).ok, true);
  assert.equal(post(input).ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "test@example.com");
  assert.match(sent[0].body, /Jüri/);
});
