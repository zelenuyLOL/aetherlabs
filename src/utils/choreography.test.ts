import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeScrollProgress,
  computeSpotlightCoords,
  dampValue,
  evaluateScrollPose,
} from './choreography';

test('clamp01 bounds out-of-range and NaN values', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.4), 1);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeScrollProgress normalizes scroll position safely', () => {
  assert.equal(computeScrollProgress(0, 3000, 1000), 0);
  assert.equal(computeScrollProgress(1000, 3000, 1000), 0.5);
  assert.equal(computeScrollProgress(2500, 3000, 1000), 1);
  assert.equal(computeScrollProgress(200, 800, 1000), 1);
});

test('evaluateScrollPose shifts from right in hero to left in features and centers at footer', () => {
  const hero = evaluateScrollPose(0, 1.6);
  const features = evaluateScrollPose(0.48, 1.6);
  const footer = evaluateScrollPose(1.0, 1.6);

  assert.ok(hero.x > 1.5, 'Hero focal object should sit center-right');
  assert.ok(features.x < -1.5, 'Features focal object should shift to the left');
  assert.equal(Math.round(footer.x * 100), 0);
});

test('evaluateScrollPose applies extra explode spread cleanly without exceeding 1', () => {
  const base = evaluateScrollPose(0.48, 1.6, 0);
  const exploded = evaluateScrollPose(0.48, 1.6, 1.0);
  assert.ok(exploded.ringSpread > base.ringSpread);
  assert.ok(exploded.ringSpread <= 1);
});

test('evaluateScrollPose reduces horizontal offset on narrow mobile aspect ratios', () => {
  const desktop = evaluateScrollPose(0, 1.6);
  const mobile = evaluateScrollPose(0, 0.5);
  assert.ok(Math.abs(mobile.x) < Math.abs(desktop.x));
  assert.ok(mobile.scale < desktop.scale);
});

test('dampValue approaches target smoothly and stays bounded', () => {
  const next = dampValue(0, 10, 6, 0.016);
  assert.ok(next > 0 && next < 10);
  const settled = dampValue(next, 10, 6, 1.0);
  assert.ok(settled > next);
});

test('computeSpotlightCoords calculates rounded local coordinates', () => {
  const coords = computeSpotlightCoords(320.4, 180.9, 100, 80);
  assert.deepEqual(coords, { x: 220, y: 101 });
});
