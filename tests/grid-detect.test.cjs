const assert = require('node:assert/strict');
const {test} = require('node:test');
const {detectGrid} = require('../scripts/grid-detect.js');
const {samples} = require('./grid-fixtures.cjs');
const baseline = require('./grid-baseline.json');

for (const {name,w,h,data} of samples()) {
  test('grid output stays unchanged: ' + name, () => {
    const {timings, debug, candidates, ...result} = detectGrid(data,w,h);
    assert.deepEqual(result, baseline[name]);
  });
}
