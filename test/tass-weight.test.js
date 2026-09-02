const test = require('node:test');
const assert = require('node:assert/strict');

const tracker = require('../assets/js/tass-weight.js');

test('formatWeight renders total ounces as pounds and ounces', () => {
  assert.equal(tracker.formatWeight(259), '16 lb 3 oz');
  assert.equal(tracker.formatWeight(256), '16 lb 0 oz');
});

test('formatDate renders an ISO date for people without timezone drift', () => {
  assert.equal(tracker.formatDate('2026-09-01'), 'September 1, 2026');
});

test('normalizeReadings filters invalid rows and sorts chronologically', () => {
  const readings = tracker.normalizeReadings([
    { date: '2026-09-03', total_ounces: 255 },
    { date: 'not-a-date', total_ounces: 250 },
    { date: '2026-09-01', total_ounces: 259 },
    { date: '2026-09-02', total_ounces: -1 },
    { date: '2026-09-04', total_ounces: 255.5 },
  ]);

  assert.deepEqual(readings, [
    { date: '2026-09-01', total_ounces: 259 },
    { date: '2026-09-03', total_ounces: 255 },
  ]);
});

test('findThresholdCrossing detects downward whole-pound crossings', () => {
  assert.deepEqual(tracker.findThresholdCrossing(259, 255), {
    crossed: true,
    direction: 'down',
    thresholdPounds: 16,
  });
});

test('findThresholdCrossing celebrates landing exactly on a lower whole pound', () => {
  assert.deepEqual(tracker.findThresholdCrossing(259, 256), {
    crossed: true,
    direction: 'down',
    thresholdPounds: 16,
  });
  assert.deepEqual(tracker.findThresholdCrossing(256, 255), {
    crossed: false,
    direction: null,
    thresholdPounds: null,
  });
});

test('findThresholdCrossing detects upward whole-pound crossings', () => {
  assert.deepEqual(tracker.findThresholdCrossing(255, 257), {
    crossed: true,
    direction: 'up',
    thresholdPounds: 16,
  });
});

test('findThresholdCrossing does not celebrate movement within one pound band', () => {
  assert.deepEqual(tracker.findThresholdCrossing(259, 258), {
    crossed: false,
    direction: null,
    thresholdPounds: null,
  });
});

test('buildChartModel places a single reading in the center with a nonzero y range', () => {
  const model = tracker.buildChartModel(
    [{ date: '2026-09-01', total_ounces: 259 }],
    700,
    320,
  );

  assert.equal(model.points.length, 1);
  assert.equal(model.points[0].x, 350);
  assert.ok(Number.isFinite(model.points[0].y));
  assert.ok(model.yMax > model.yMin);
});

test('buildChartModel spaces readings by elapsed calendar time', () => {
  const model = tracker.buildChartModel([
    { date: '2026-09-01', total_ounces: 259 },
    { date: '2026-09-02', total_ounces: 258 },
    { date: '2026-09-11', total_ounces: 257 },
  ], 700, 320);

  assert.equal(model.points[0].x, 56);
  assert.ok(Math.abs(model.points[1].x - 118.4) < 0.001);
  assert.equal(model.points[2].x, 680);
});

test('claimCelebration records the first visit and suppresses repeats', () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };

  assert.equal(tracker.claimCelebration(storage, 'reading-key'), true);
  assert.equal(tracker.claimCelebration(storage, 'reading-key'), false);
});

test('claimCelebration fails closed when storage is unavailable or denied', () => {
  const deniedRead = { getItem: () => { throw new Error('denied'); } };
  const deniedWrite = {
    getItem: () => null,
    setItem: () => { throw new Error('denied'); },
  };

  assert.equal(tracker.claimCelebration(null, 'reading-key'), false);
  assert.equal(tracker.claimCelebration(deniedRead, 'reading-key'), false);
  assert.equal(tracker.claimCelebration(deniedWrite, 'reading-key'), false);
});

test('resolveStorage tolerates an inaccessible localStorage getter', () => {
  const windowRef = {};
  Object.defineProperty(windowRef, 'localStorage', {
    get: () => { throw new Error('denied'); },
  });

  assert.equal(tracker.resolveStorage(undefined, windowRef), null);
});

test('findThresholdCrossing handles equal readings and multi-pound jumps', () => {
  assert.deepEqual(tracker.findThresholdCrossing(255, 255), {
    crossed: false,
    direction: null,
    thresholdPounds: null,
  });
  assert.deepEqual(tracker.findThresholdCrossing(260, 230), {
    crossed: true,
    direction: 'down',
    thresholdPounds: 15,
  });
  assert.deepEqual(tracker.findThresholdCrossing(230, 275), {
    crossed: true,
    direction: 'up',
    thresholdPounds: 17,
  });
});

test('celebrationKey is stable for a particular latest reading', () => {
  assert.equal(
    tracker.celebrationKey({ date: '2026-09-01', total_ounces: 259 }),
    'tass-weight-confetti:2026-09-01:259',
  );
});
