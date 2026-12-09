'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { sample, finish } = require('../scripts/pixel-convert.js');

function fixture(w, h, fn) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(fn(x, y), (y*w+x)*4);
  return { width: w, height: h, data };
}
function rgba(img,x,y) {
  const i = 4*(y*img.width+x);
  return Array.from(img.data.subarray(i,i+4));
}
const clear = [0,0,0,0];
const red = [234,12,7,255];
test('rectangular input fits a centred exact 16×16 texture without stretching', () => {
  const src = fixture(20,10,(x) => x < 10 ? red : [2,9,255,255]);
  const out = sample(src,16,16);
  assert.deepEqual([out.width,out.height,out.data.length],[16,16,1024]);
  for (let y=0;y<16;y++) for(let x=0;x<16;x++)
    assert.deepEqual(rgba(out,x,y),y<4 || y>=12 ? clear : x<8 ? red : [2,9,255,255]);
});
test('soft downsampling weights area in premultiplied alpha; invisible RGB never bleeds', () => {
  const src = fixture(3,1,(x) => x===1 ? [0,128,240,255] : [255,0,0,0]);
  const copy = src.data.slice();
  const out = sample(src,2,1,{fit:'stretch'});
  assert.deepEqual(rgba(out,0,0),[0,128,240,85]);
  assert.deepEqual(rgba(out,1,0),[0,128,240,85]);
  assert.deepEqual(src.data,copy);
  assert.deepEqual(rgba(sample(fixture(2,2,()=>[100,200,20,0]),1,1),0,0),clear);
});
test('exact area filtering retains details missed by centre sampling', () => {
  const out = sample(fixture(4,4,(x,y)=>x===0 && y===0 ? [255,255,255,255] : [0,0,0,255]),1,1);
  assert.deepEqual(rgba(out,0,0),[16,16,16,255]);
});
test('integer upscaling and ROI preserve hard edges without reading outside the crop', () => {
  const src = fixture(4,3,(x,y)=>y===1 && x===1 ? red : y===1 && x===2 ? [9,71,32,192] : [22,255,22,255]);
  const out = sample(src,16,16,{region:{x:1,y:1,w:2,h:1}});
  for(let y=0;y<16;y++) for(let x=0;x<16;x++)
    assert.deepEqual(rgba(out,x,y),y<4 || y>=12 ? clear : x<8 ? red : [9,71,32,192]);
});
test('binary alpha includes threshold, clears hidden colors, never fills transparent padding', () => {
  const src=fixture(4,1,(x)=>[140,22,33,[0,127,128,255][x]]);
  const out=finish(src,{alpha:'binary',threshold:128});
  assert.deepEqual(Array.from(out.data),[...clear,...clear,140,22,33,255,140,22,33,255]);
  assert.deepEqual(rgba(finish(src,{alpha:'binary',threshold:0}),0,0),clear);
  assert.deepEqual(rgba(src,0,0),[140,22,33,0]);
});
test('outline is exactly one four-connected ring; no row wrapping, propagation or diagonal dots', () => {
  const out=finish(fixture(5,3,(x,y)=>x===4 && y===1 ? red : clear),{outline:true});
  for(let y=0;y<3;y++) for(let x=0;x<5;x++) {
    const p=rgba(out,x,y);
    if (x===4 && y===1) assert.deepEqual(p,red);
    else if (Math.abs(x-4)+Math.abs(y-1)===1) assert.deepEqual(p,[32,32,40,255]);
    else assert.deepEqual(p,clear);
  }
});
test('outline reserves room on all sides of a fully opaque 16×16 export', () => {
  const out=sample(fixture(16,16,()=>red),16,16,{outline:true});
  for (const [x,y] of [[0,8],[8,0],[15,7],[7,15]]) assert.deepEqual(rgba(out,x,y),[32,32,40,255]);
  assert.deepEqual(rgba(out,0,0),clear);
  assert.deepEqual(rgba(out,1,1),red);
});
test('RGB555 optionally snaps RGB only; soft outlined edges preserve coverage', () => {
  const src=fixture(3,1,x=>x===1 ? [123,126,19,39] : clear);
  const out=finish(src,{rgb555:true,outline:true});
  assert.deepEqual(rgba(out,1,0),[123,123,16,39]);
  assert.deepEqual(rgba(out,0,0),[33,33,41,39]);
  assert.deepEqual(rgba(src,1,0),[123,126,19,39]);
});
test('rejects malformed buffers, empty/outside regions and unbounded outputs before allocation', () => {
  const src=fixture(2,2,()=>red);
  for(const dims of [[0,16],[2.5,16],[16,2049]]) assert.throws(()=>sample(src,...dims),RangeError);
  for(const region of [{x:-1,y:0,w:2,h:2},{x:2,y:2,w:2,h:2},{x:0,y:0,w:0,h:2}])
    assert.throws(()=>sample(src,16,16,{region}),RangeError);
  assert.throws(()=>sample({...src,data:new Uint8Array(3)},16,16),TypeError);
});
test('worker/browser script exposes the identical API without CommonJS', () => {
  const globals={}; vm.createContext(globals);
  vm.runInContext(fs.readFileSync(require.resolve('../scripts/pixel-convert.js'),'utf8'),globals);
  for(const key of ['sample','finish']) assert.equal(typeof globals.ChromaPixelConvert[key],'function');
});
