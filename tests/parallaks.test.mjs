import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionProgress, parallaxOffset } from '../docs/parallaks-v1.mjs';

test('teema ilmub sujuvalt nähtavale ja jääb lehe lõpus nähtavaks', () => {
  assert.equal(sectionProgress(900, 800), 0);
  assert.equal(sectionProgress(400, 800), 1);
  const middle = sectionProgress(616, 800);
  assert.ok(middle > 0 && middle < 1);
  assert.equal(sectionProgress(900, 800, true), 1);
  assert.equal(sectionProgress(0, 0), 1);
});

test('pildi liikumine jääb piiratud vahemikku', () => {
  assert.equal(parallaxOffset(-100, 800), 0);
  assert.equal(parallaxOffset(100, 800), 6.5);
  assert.equal(parallaxOffset(10000, 800), 24);
  assert.equal(parallaxOffset(100, 0), 0);
});
