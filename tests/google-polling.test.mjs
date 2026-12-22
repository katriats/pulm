import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../receiver/google-apps-script/polling/Code.gs", import.meta.url), "utf8");
const row = (suffix, attendance = "yes") => ({
  id: "00000000-0000-4000-8000-" + suffix.padStart(12, "0"),
  name: "Külaline", companionName: "Kaaslane", attendance
});
function setup() {
  const state = { rows: [], props: new Map(), sent: [], triggers: [], fail: false };
  const context = {
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify({ responses: state.rows }) }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: k => state.props.get(k) ?? null,
      setProperty: (k, v) => state.props.set(k, v)
    }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "organizer@example.com" }) },
    MailApp: { sendEmail: (...args) => { if (state.fail) throw Error("Saatmine ebaõnnestus"); state.sent.push(args); } },
    ScriptApp: {
      getProjectTriggers: () => state.triggers,
      newTrigger: handler => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => state.triggers.push({ getHandlerFunction: () => handler }) }) }) })
    }
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { state, context };
}
test("esimene käivitus ei saada olemasolevaid vastuseid ja loob ühe päästiku", () => {
  const { state, context } = setup();
  state.rows = [row("1")];
  context.installNotifications();
  context.installNotifications();
  assert.equal(state.sent.length, 0);
  assert.equal(state.triggers.length, 1);
});
test("uus jah saadab ühe kirja, ei ja kordus ei saada", () => {
  const { state, context } = setup();
  context.installNotifications();
  state.rows = [row("1"), row("2", "no")];
  context.checkRsvps();
  context.checkRsvps();
  assert.equal(state.sent.length, 1);
  assert.equal(state.sent[0][0], "organizer@example.com");
  assert.match(state.sent[0][2], /Kaaslane: Kaaslane/);
});
test("saatmise tõrge jätab kinnituse korduskatseks", () => {
  const { state, context } = setup();
  context.installNotifications();
  state.rows = [row("1")];
  state.fail = true;
  assert.throws(() => context.checkRsvps());
  state.fail = false;
  context.checkRsvps();
  assert.equal(state.sent.length, 1);
});
test("osalemise muutmine jah peale saadab teavituse", () => {
  const { state, context } = setup();
  state.rows = [row("1", "no")];
  context.installNotifications();
  state.rows = [row("1")];
  context.checkRsvps();
  assert.equal(state.sent.length, 1);
});
