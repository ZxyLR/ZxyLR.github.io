const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {samples} = require('./grid-fixtures.cjs');

if (!process.argv[2]) throw Error('Usage: node tests/bench-grid-detect.cjs BASELINE_JS [ODD_RUN_COUNT]');
const count = Number(process.argv[3] || 9);
assert.ok(Number.isInteger(count) && count >= 3 && count % 2 === 1, 'use an odd count >= 3');
const methods = [
  require(resolve(process.argv[2])).detectGrid,
  require('../scripts/grid-detect.js').detectGrid,
];
const median = values => [...values].sort((a,b)=>a-b)[values.length >> 1];
const stable = ({timings,...rest}) => rest;

for (const {name,w,h,data} of samples()) {
  for (let i=0;i<3;i++) for (const detect of methods) detect(data,w,h,{debug:true});
  const elapsed=[[],[]];
  for (let i=0;i<count;i++) {
    const [a,b]=[i%2,1-i%2];
    const outputs=[];
    for (const index of [a,b]) {
      const time=performance.now();
      outputs[index]=methods[index](data,w,h,{debug:true});
      elapsed[index].push(performance.now()-time);
    }
    assert.deepEqual(stable(outputs[0]),stable(outputs[1]),name);
  }
  const [before,after] = elapsed.map(median);
  console.log(JSON.stringify({name,width:w,height:h,runs:count,beforeMs:+before.toFixed(2),afterMs:+after.toFixed(2),reduction:before<0.01?null:+(100*(1-after/before)).toFixed(1),result:'identical except timing'}));
}
