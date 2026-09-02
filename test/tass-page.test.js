const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

test('Tass data starts with the reported September 1 reading', () => {
  const data = read('_data/tass_weights.yml');
  assert.match(data, /date:\s*["']?2026-09-01["']?/);
  assert.match(data, /total_ounces:\s*259/);
});

test('Tass page exposes the chart, latest reading, accessible history, and JSON data', () => {
  const page = read('tass.md');
  assert.match(page, /permalink:\s*\/tass\.html/);
  assert.match(page, /tass_tracker:\s*true/);
  assert.match(page, /id="tass-latest-weight"/);
  assert.match(page, /id="tass-weight-chart"/);
  assert.match(page, /id="tass-threshold-message"/);
  assert.match(page, /id="tass-weight-data"/);
  assert.match(page, /tass_weight_readings\s*\|\s*jsonify/);
  assert.match(page, /<table[\s\S]*tass_weight_readings/);
});

test('Tass page sorts readings once for latest, history, and client data', () => {
  const page = read('tass.md');
  assert.match(page, /assign tass_weight_readings = site\.data\.tass_weights \| sort: ["']date["']/);
  assert.match(page, /assign latest_reading = tass_weight_readings \| last/);
  assert.match(page, /assign readings_newest_first = tass_weight_readings \| reverse/);
  assert.match(page, /tass_weight_readings \| jsonify/);
});

test('Tass JSON cannot terminate its application-json script element', () => {
  const page = read('tass.md');
  assert.ok(page.includes('jsonify | replace: "<", "\\u003c"'));
  assert.match(page, /<script id="tass-weight-data"[^>]*>\{\{ tass_weight_json \}\}<\/script>/);
});

test('Tass YAML readings satisfy the shared server/client schema', () => {
  const data = read('_data/tass_weights.yml');
  const entries = [];
  const entryPattern = /^-\s*date:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*\n\s*total_ounces:\s*(\d+)\s*$/gm;
  let match;
  while ((match = entryPattern.exec(data)) !== null) {
    entries.push({ date: match[1], total_ounces: match[2] });
  }

  const listItems = (data.match(/^\s*-\s/gm) || []).length;
  assert.ok(
    entries.length >= 1,
    'at least one recognized reading row must exist',
  );
  assert.equal(
    listItems,
    entries.length,
    'every YAML list item must match the strict date+total_ounces schema; unrecognized row forms must fail here instead of bypassing validation',
  );

  const seenDates = new Set();
  for (const entry of entries) {
    assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(`${entry.date}T00:00:00Z`)));
    assert.ok(!seenDates.has(entry.date), 'dates must be unique');
    seenDates.add(entry.date);
    const ounces = Number.parseInt(entry.total_ounces, 10);
    assert.ok(ounces > 0);
    assert.ok(ounces <= Number.MAX_SAFE_INTEGER);
  }
  const dates = entries.map((entry) => entry.date);
  const sorted = [...dates].sort();
  assert.deepEqual(dates, sorted, 'YAML rows must be chronological');
});

test('Every reading.date and latest_reading.date Liquid output is escaped', () => {
  const page = read('tass.md');
  const allOutputs = (page.match(/(?:latest_reading|reading)\.date/g) || []).length;
  const escapedOutputs = (page.match(/(?:latest_reading|reading)\.date \| escape/g) || []).length;

  assert.ok(allOutputs >= 4, 'expected the known data-derived date outputs to exist');
  assert.equal(
    escapedOutputs,
    allOutputs,
    'every data-derived date output must be immediately escaped; an unescaped output anywhere fails here',
  );
  assert.match(page, /<table class="tass-history" aria-labelledby="tass-history-heading">/);
  assert.match(page, /<h2 id="tass-history-heading">/);
});

test('Homepage links to the public Tass tracker', () => {
  assert.match(read('index.md'), /\[Tass(?:'s)? weight tracker\]\(tass\.html\)/i);
});

test('Homepage layout keeps the original site title outside the Tass tracker', () => {
  const layout = read('_layouts/homepage.html');
  assert.match(layout, /if page\.tass_tracker and page\.title/);
});

test('Homepage layout loads tracker assets only for the Tass page', () => {
  const layout = read('_layouts/homepage.html');
  assert.match(layout, /if page\.tass_tracker/);
  assert.match(layout, /assets\/css\/tass-weight\.css/);
  assert.match(layout, /assets\/js\/tass-weight\.js/);
  assert.match(layout, /TassWeightTracker\.init/);
});

test('Tass page has its own canonical URL and test sources stay out of the built site', () => {
  const page = read('tass.md');
  const layout = read('_layouts/homepage.html');
  const config = read('_config.yml');
  assert.match(page, /canonical:\s*https:\/\/maria-wu\.github\.io\/tass\.html/);
  assert.match(layout, /page\.canonical\s*\|\s*default:\s*site\.canonical/);
  assert.match(config, /exclude:[\s\S]*- test\//);
});

test('Chart points are noninteractive because the history table carries the data', () => {
  const script = read('assets/js/tass-weight.js');
  assert.doesNotMatch(script, /tabindex:/);
  assert.match(script, /role:\s*'img'/);
});

test('Tracker stylesheet includes chart and reduced-motion behavior', () => {
  const stylesheet = read('assets/css/tass-weight.scss');
  assert.match(stylesheet, /\.tass-chart-svg/);
  assert.match(stylesheet, /\.tass-confetti-piece/);
  assert.match(stylesheet, /prefers-reduced-motion:\s*reduce/);
});
