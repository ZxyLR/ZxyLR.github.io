const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

const worker = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

function setup({prefix = '/', online = false} = {}) {
  const origin = 'https://example.test';
  const handlers = {};
  const storage = new Map();
  const fetched = [];
  let claimed = 0;
  const key = request => typeof request === 'string'
    ? new URL(request, origin + prefix).href : request.url;
  const open = async name => {
    if (!storage.has(name)) storage.set(name, new Map());
    const entries = storage.get(name);
    return {
      match: async request => entries.get(key(request)),
      put: async (request, value) => entries.set(key(request), value),
      addAll: async urls => { for (const url of urls) entries.set(key(url), key(url)); },
    };
  };
  vm.runInNewContext(worker, {
    URL,
    self: {
      location: new URL(prefix + 'sw.js', origin),
      addEventListener(name, listener) { handlers[name] = listener; },
      clients: {claim() { claimed++; }},
      skipWaiting() {},
    },
    caches: {
      open, keys: async () => [...storage.keys()],
      delete: async name => storage.delete(name),
      match: async request => {
        for (const entries of storage.values()) {
          if (entries.has(key(request))) return entries.get(key(request));
        }
        return undefined;
      },
    },
    async fetch(request) {
      fetched.push(request.url);
      if (!online) throw new Error('offline');
      return {type:'basic', ok:true, clone:() => 'fresh'};
    },
  });
  return {
    setOnline(value) { online = value; },
    open, fetched, current: () => [...storage.keys()].find(key => /^chroma-cache-/.test(key)),
    names: () => [...storage.keys()].sort(), claimed: () => claimed,
    lifecycle(name) {
      let pending;
      handlers[name]({waitUntil(value) { pending = value; }});
      return pending;
    },
    fetch(url, mode = 'same-origin', method = 'GET') {
      let response;
      handlers.fetch({request:{url:key(url),mode,method},respondWith(value) { response = value; }});
      return response;
    },
  };
}

test('activation clears old Chroma caches but preserves SGM and other apps', async () => {
  const f = setup();
  await f.lifecycle('install');
  const current = f.current();
  await f.open('chroma-cache-obsolete');
  await f.open('sgm-cache-fixture');
  await f.open('unrelated-app-v4');
  await f.lifecycle('activate');
  assert.deepEqual(f.names(), [current,'sgm-cache-fixture','unrelated-app-v4'].sort());
  assert.equal(f.claimed(), 1);
});

test('sibling pages and assets are not intercepted, including index.html links', async () => {
  const f = setup();
  await f.lifecycle('install');
  for (const url of ['/sgm-build-optimizer/','/sgm-build-optimizer/index.html','/not-chroma']) {
    assert.equal(await f.fetch(url,'navigate'), undefined, url);
  }
  assert.equal(await f.fetch('/sgm-build-optimizer/src/app.js'), undefined);
  assert.deepEqual(f.fetched, []);
});

test('offline Chroma home and core JS load from its own cache only', async () => {
  const f = setup();
  const other = await f.open('another-app');
  await other.put('/index.html','foreign index');
  await other.put('/scripts/app.js?v=28','foreign script');
  await f.lifecycle('install');
  assert.equal(await f.fetch('/index.html','navigate'),'https://example.test/index.html');
  assert.equal(await f.fetch('/scripts/app.js?v=28'),'https://example.test/scripts/app.js?v=28');
});

test('a subpath preview still loads its own offline home', async () => {
  const f = setup({prefix:'/preview/'});
  await f.lifecycle('install');
  assert.equal(await f.fetch('/preview/?view=default','navigate'),'https://example.test/preview/index.html');
  assert.equal(await f.fetch('/preview/scripts/sub-studios.js?v=28'),'https://example.test/preview/scripts/sub-studios.js?v=28');
  assert.equal(await f.fetch('/preview/other/index.html','navigate'),undefined);
});

test('online Chroma navigation stays network-first and skips other origins and POST', async () => {
  const f = setup({online:true});
  await f.lifecycle('install');
  const res = await f.fetch('/','navigate');
  assert.equal(res.clone(),'fresh');
  assert.equal(f.fetch('https://elsewhere.test/styles/app.css'),undefined);
  assert.equal(f.fetch('/','navigate','POST'),undefined);
  assert.deepEqual(f.fetched,['https://example.test/']);
});


test('photo conversion assets are fetched on demand and cached for return visits', async () => {
  const f = setup({ online:true });
  await f.lifecycle('install');
  for (const name of ['pixel-convert.js','pixel-presets.js']) {
    const url = '/scripts/'+name+'?v=28';
    const first = await f.fetch(url);
    assert.equal(first?.ok,true);
    f.setOnline(false);
    assert.equal(await f.fetch(url),'fresh');
    f.setOnline(true);
    assert.equal(await f.fetch('/sibling'+url),undefined);
  }
});
