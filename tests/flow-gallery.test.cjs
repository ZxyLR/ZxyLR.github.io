const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'scripts/app.js'), 'utf8');
const start = app.indexOf('const projectGallery={};');
const end = app.indexOf("const projectKind=", start);
assert.ok(start >= 0 && end > start, 'Flow gallery controller must exist');
const controller = app.slice(start, end);
const base = {id:'base',name:'ColorFlow test'};
const image = {id:'image-mask',name:'Image mask test',image:true};

function setup({baseResponses = [[base]], imageResponses = [[image]]} = {}) {
  const sources = {base:baseResponses, image:imageResponses};
  const loads = {base:0, image:0};
  const detail = element();
  let modalOpens = 0;
  function element() {
    const listeners = {};
    return {
      children: [], dataset: {}, style: {}, value: '', textContent: '',
      classList: {add() {}, remove() {}},
      setAttribute() {},
      addEventListener(name, fn) { listeners[name] = fn; },
      append(...items) { this.children.push(...items); },
      add(option) { this.append(option); },
      replaceChildren(...items) { this.children = items; this.textContent = ''; },
      showModal() { modalOpens++; this.open = true; },
      close() { this.open = false; listeners.close?.(); },
    };
  }
  const elements = new Map();
  const $ = id => {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  };
  vm.runInNewContext(controller, {
    $, document: {createElement: element, querySelector() { return detail; }},
    window: {addEventListener() {}}, board: {layers: []}, active: () => undefined,
    Option: class { constructor(text, value) { Object.assign(this, {text,value}); } },
    indexedDB: {open() { const req = {}; queueMicrotask(() => req.onerror()); return req; }},
    async fetch(url) {
      const key = url.includes('flow-image-originals') ? 'image' : 'base';
      const response = await sources[key][loads[key]++];
      if (response instanceof Error) throw response;
      if (typeof response === 'number') return {ok:false,status:response};
      assert.ok(response, 'unexpected request to ' + key);
      return {ok:true,json:async () => response};
    },
  }, {filename: 'Chroma Flow gallery controller'});
  return {
    open: () => $('addRainbow').onclick(),
    close: () => $('flowGallery').close(),
    group: name => { $('flowGroup').value = name; $('flowGroup').onchange(); },
    tiles: () => $('flowGrid').children.map(tile => tile.dataset.key),
    message: () => $('flowMessage').textContent,
    modalOpens: () => modalOpens,
    loads,
  };
}

test('failed image presets are reported, retried, and restored without refetching ColorFlow', async () => {
  const f = setup({imageResponses:[503,[image]]});
  await f.open();
  assert.deepEqual(f.tiles(), ['rainbow','base']);
  const warning = f.message();
  f.close();
  await f.open();
  f.group('image');
  assert.deepEqual(f.tiles(), ['image-mask']);
  assert.match(warning, /图片渐变.*重试/);
  assert.deepEqual(f.loads, {base:1,image:2});
});

test('ColorFlow failure leaves image presets usable and only retries ColorFlow', async () => {
  const f = setup({baseResponses:[new Error('offline'),[base]]});
  await f.open();
  assert.deepEqual(f.tiles(), ['rainbow','image-mask']);
  assert.match(f.message(), /ColorFlow.*重试/);
  f.close();
  await f.open();
  f.group('original');
  assert.deepEqual(f.tiles(), ['base']);
  assert.deepEqual(f.loads, {base:2,image:1});
});

test('a non-array response is retried, but a valid empty list is cached', async () => {
  const f = setup({baseResponses:[[]],imageResponses:[{error:'wrong payload'},[image]]});
  await f.open();
  f.close();
  await f.open();
  assert.deepEqual(f.tiles(), ['rainbow','image-mask']);
  assert.deepEqual(f.loads, {base:1,image:2});
});

test('repeated clicks while fetching open one dialog and issue one request per source', async () => {
  let finish;
  const delayed = new Promise(resolve => {finish = resolve;});
  const f = setup({imageResponses:[delayed]});
  const clicks = [f.open(),f.open(),f.open()];
  finish([image]);
  await Promise.all(clicks);
  assert.equal(f.modalOpens(), 1);
  assert.deepEqual(f.loads, {base:1,image:1});
  assert.deepEqual(f.tiles(), ['rainbow','image-mask','base']);
});
