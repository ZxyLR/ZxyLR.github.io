'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.resolve(__dirname, '../scripts/pixel-presets.js');
const presets = require(file);

const keys = ['block','brightness','contrast','crisp','dither','limit','outline','paletteId','photoSize'];
const sortKeys = obj => Object.keys(obj).sort();

test('every recipe is self-contained and uses a supported color treatment and photo grid', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
  const selectValues = id => {
    const select = html.match(new RegExp('<select\\b[^>]*\\bid="' + id + '"[^>]*>([\\s\\S]*?)</select>'));
    assert.ok(select, id);
    return new Set([...select[1].matchAll(/<option\b[^>]*\bvalue="([^"]+)"/g)].map(m => m[1]));
  };
  const palettes = selectValues('ptPalette'), dithers = selectValues('ptDither');
  assert.ok(presets.list.length >= 5 && presets.list.length <= 6);
  assert.equal(new Set(presets.list.map(p => p.id)).size, presets.list.length);
  assert.equal(new Set(presets.list.map(p => JSON.stringify(p.settings))).size, presets.list.length);
  for (const {id,title,description,settings:s} of presets.list) {
    assert.ok(id && title.trim() && description.trim());
    assert.deepEqual(sortKeys(s), keys);
    assert.ok([16,32,64].includes(s.photoSize) && Number.isInteger(s.limit) && s.limit >= 2 && s.limit <= 256);
    assert.ok(Number.isInteger(s.block) && s.block >= 1 && s.block <= 100);
    assert.ok(palettes.has(s.paletteId) && dithers.has(s.dither));
    assert.ok([s.brightness,s.contrast].every(n => Number.isInteger(n) && Math.abs(n) <= 100));
    assert.ok([s.crisp,s.outline].every(flag => typeof flag === 'boolean'));
  }
});

test('icon, true-color, DMG and PICO-8 recipes have genuinely different reductions', () => {
  const icon = presets.apply({}, 'icon-16'), photo = presets.apply({}, 'true-color');
  assert.deepEqual([icon.photoSize,icon.limit,icon.paletteId,icon.dither], [16,4,'auto','none']);
  assert.deepEqual([photo.limit,photo.paletteId,photo.dither,photo.crisp,photo.outline], [256,'auto','none',false,false]);
  assert.equal(presets.apply({}, 'dmg').paletteId, 'gbdmg');
  assert.equal(presets.apply({}, 'pico8').paletteId, 'pico8');
  assert.equal(presets.apply({}, 'ink').paletteId, 'mono');
});

test('only style settings change; the image, crop, previous grid and export settings remain intact', () => {
  const source = {opaque:true}, region = Object.freeze({x:1,y:2,w:5,h:9});
  const grid = Object.freeze({stepX:3,stepY:5});
  const initial = Object.freeze({source,region,autoGrid:grid,size:1024,customPalette:['#012345'],limit:2,dither:'floyd'});
  for (const item of presets.list) {
    const applied = presets.apply(initial, item.id);
    assert.notEqual(applied, initial);
    assert.equal(applied.source, source);
    assert.equal(applied.region, region);
    assert.equal(applied.autoGrid, grid);
    assert.equal(applied.customPalette, initial.customPalette);
    assert.equal(applied.size, 1024);
    assert.deepEqual(applied, {...initial,...item.settings});
    assert.deepEqual(presets.apply(presets.apply(initial,'ink'), item.id), applied);
  }
  for (const id of ['',null,'__proto__','not-a-style']) {
    const unchanged = presets.apply(initial, id);
    assert.notEqual(unchanged, initial);
    assert.deepEqual(unchanged, initial);
  }
});

test('catalog is read-only and also loads as a standalone browser script', () => {
  assert.ok(Object.isFrozen(presets) && Object.isFrozen(presets.list));
  for (const recipe of presets.list) {
    assert.ok(Object.isFrozen(recipe) && Object.isFrozen(recipe.settings));
  }
  const ctx = {window:{}};
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, {filename:file});
  assert.equal(JSON.stringify(ctx.window.ChromaPixelPresets.list), JSON.stringify(presets.list));
  assert.equal(ctx.window.ChromaPixelPresets.apply({}, 'icon-16').limit, 4);
});
