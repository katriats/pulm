import test from "node:test";
import assert from "node:assert/strict";
import { countAttendees } from "../receiver/public/attendance-count-v1.mjs";

test("counts attending guests and named companions only", () => {
  const rows = [
    { attendance: "yes", companionName: "A" },
    { attendance: "yes", companionName: "  " },
    { attendance: "yes", companionName: null },
    { attendance: "no", companionName: "B" }
  ];
  assert.deepEqual(countAttendees(rows), { guests: 3, companions: 1, total: 4 });
});

test("reflects additions, edits and deletions", () => {
  const rows = new Map();
  assert.equal(countAttendees(rows.values()).total, 0);
  rows.set(1, { attendance: "yes", companionName: "A" });
  assert.equal(countAttendees(rows.values()).total, 2);
  rows.set(1, { attendance: "no", companionName: "A" });
  assert.equal(countAttendees(rows.values()).total, 0);
  rows.delete(1);
  assert.equal(countAttendees(rows.values()).total, 0);
});
