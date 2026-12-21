import test from 'node:test';
import assert from 'node:assert/strict';
import { wheelDistance, nextScrollTarget, enableSmoothWheel } from '../docs/kerimine-v1.mjs';

test('teisendab kerimisühikud ja piirab väga suuri samme', () => {
  assert.equal(wheelDistance({ deltaMode: 0, deltaY: 100 }, 800), 100);
  assert.equal(wheelDistance({ deltaMode: 1, deltaY: -3 }, 800), -54);
  assert.equal(wheelDistance({ deltaMode: 2, deltaY: 1 }, 800), 800);
  assert.equal(wheelDistance({ deltaMode: 0, deltaY: 9000 }, 800), 2400);
});

test('liidab samme, vahetab suunda ja arvestab lehe piire', () => {
  assert.equal(nextScrollTarget(100, 200, 80, 500), 280);
  assert.equal(nextScrollTarget(100, 200, -40, 500), 60);
  assert.equal(nextScrollTarget(100, 100, -200, 500), 0);
  assert.equal(nextScrollTarget(100, 200, 500, 500), 500);
});

test('kerimine jõuab sihtpunkti ja vähendatud liikumine jääb brauserile', () => {
  const handlers = new Map(), frames = new Map();
  let time = 0, id = 0;
  const preference = { matches: false, addEventListener() {} };
  const win = {
    Element: class {}, document: { scrollingElement: { scrollHeight: 2000 }, body: {} },
    innerHeight: 800, scrollY: 0, matchMedia: () => preference,
    performance: { now: () => time },
    addEventListener: (name, fn) => handlers.set(name, fn),
    requestAnimationFrame: fn => { frames.set(++id, fn); return id; },
    cancelAnimationFrame: key => frames.delete(key),
    scrollTo: ({ top }) => { win.scrollY = Math.round(top); }
  };
  enableSmoothWheel(win);
  let prevented = false;
  const wheel = { cancelable: true, deltaX: 0, deltaY: 100, deltaMode: 0, composedPath: () => [], preventDefault: () => { prevented = true; } };
  handlers.get('wheel')(wheel);
  assert.equal(prevented, true);
  for (let i = 0; i < 200 && frames.size; i++) {
    time += 16;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(fn => fn(time));
  }
  assert.equal(win.scrollY, 100);
  assert.equal(frames.size, 0);
  preference.matches = true;
  prevented = false;
  handlers.get('wheel')(wheel);
  assert.equal(prevented, false);
});
