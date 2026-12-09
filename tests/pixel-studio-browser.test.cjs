'use strict';
// Opt-in: CHROMA_BROWSER_TEST=1 node --test tests/pixel-studio-browser.test.cjs
// Requires Playwright and Chromium. Set CHROMIUM_BIN to use a system browser.
// The normal dependency-free JS suite skips this file; an explicit run must fail
// (not silently skip) when Playwright or a working browser is missing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { once } = require('node:events');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
async function serve(t) {
  const server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    try {
      const p = path.resolve(ROOT, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
      if (!p.startsWith(ROOT + path.sep)) throw new Error('outside root');
      const bytes = await fs.readFile(p);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }).end(bytes);
    } catch { res.writeHead(404).end(); }
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  return 'http://127.0.0.1:' + server.address().port + '/';
}

// The 3:2 source exposes accidental stretch/crop. The two variants give the
// gallery different data with identical dimensions and preset configuration.
async function inputPng(page, alternate = false) {
  const base64 = await page.evaluate(alternate => {
    const c = document.createElement('canvas');
    c.width = 60; c.height = 40;
    const ctx = c.getContext('2d');
    const colors = ['#ba2949', '#fcac47', '#653853'];
    for (let y = 0; y < 8; ++y) for (let x = 0; x < 12; ++x) {
      const id = (x * 7 + y * 5 + x * y) % 3;
      ctx.fillStyle = colors[id];
      ctx.fillRect(x * 5, y * 5, 5, 5);
    }
    if (alternate) {
      // A continuous gradient and a non-aligned highlight, not an existing sprite grid.
      const grad = ctx.createLinearGradient(0, 0, 60, 40);
      grad.addColorStop(0, '#1933b1'); grad.addColorStop(.57, '#3be6c9'); grad.addColorStop(1, '#9185fc');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 60, 40);
      ctx.fillStyle = '#c8ffea'; ctx.beginPath(); ctx.arc(18, 19, 8, 0, Math.PI * 2); ctx.fill();
    }
    return c.toDataURL('image/png').split(',')[1];
  }, alternate);
  const name = alternate ? 'mint-source.png' : 'coral-source.png';
  await page.locator('#ptFile').setInputFiles({ name, mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  await page.waitForFunction(name => document.querySelector('#ptName').textContent === name, name);
}

async function settings(page) {
  return page.evaluate(() => {
    const ids = ['ptPhotoSize', 'ptBlock', 'ptLimit', 'ptPalette', 'ptDither', 'ptContrast',
      'ptBrightness', 'ptCrisp', 'ptOutline', 'ptSize', 'ptCompare'];
    return {
      values: Object.fromEntries(ids.map(id => {
        const e = document.getElementById(id);
        return [id, e.type === 'checkbox' ? e.checked : e.value];
      })),
      render: document.querySelector('#ptPixels').toDataURL(),
      source: document.querySelector('#ptOriginal').toDataURL()
    };
  });
}

async function selectAndRender(page, size) {
  await page.locator('#ptPhotoSize').selectOption(String(size));
  await page.waitForFunction(n => {
    const el = document.getElementById('ptPixels');
    return !document.getElementById('ptPng').disabled && el.width === n && el.height === n;
  }, size);
}

async function openGallery(page) {
  await page.locator('#ptPresetsOpen').click();
  await page.locator('#ptPresetsDialog[open]').waitFor();
  // A canvas starts transparent before the first asynchronous thumbnail paint.
  // Never proceed on a placeholder: it would hide preview-generator regressions.
  const id = '#ptPresetsGrid button[data-preset="icon-16"]';
  await page.waitForFunction(id => {
    const btn = document.querySelector(id), el = btn?.querySelector('canvas,img');
    if (!el || btn.disabled) return false;
    if (el.tagName === 'IMG') return el.complete && el.naturalWidth > 0;
    return el.getContext('2d').getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 0);
  }, id);
  return page.locator(id);
}

async function thumbnail(button) {
  return button.locator('canvas,img').first().evaluate(el => {
    const c = document.createElement('canvas');
    c.width = el.naturalWidth || el.width; c.height = el.naturalHeight || el.height;
    c.getContext('2d').drawImage(el, 0, 0);
    return c.toDataURL();
  });
}

async function fits(page, selectors) {
  for (const selector of selectors) {
    const dimensions = await page.locator(selector).evaluate(el => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, scroll: el.scrollWidth, client: el.clientWidth, viewport: innerWidth };
    });
    assert.ok(dimensions.left >= -1 && dimensions.right <= dimensions.viewport + 1 &&
      dimensions.scroll <= dimensions.client + 1, selector + ' must fit the viewport: ' + JSON.stringify(dimensions));
  }
}

async function pngExport(page, scale = 1) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#ptPng').click()]);
  const stream = await download.createReadStream();
  const chunks = []; for await (const chunk of stream) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'real PNG signature');
  assert.equal(bytes.toString('ascii', 12, 16), 'IHDR');
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [16 * scale, 16 * scale]);
  const decoded = await page.evaluate(async ({ b64, scale }) => {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = document.createElement('canvas'); c.width = image.width; c.height = image.height;
    const ctx = c.getContext('2d'); ctx.drawImage(image, 0, 0); image.close();
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const preview = document.getElementById('ptPixels');
    const expected = preview.getContext('2d').getImageData(0, 0, preview.width, preview.height).data;
    const same = data.every((v, i) => {
      const px = Math.floor(i / 4), x = Math.floor((px % c.width) / scale);
      const y = Math.floor(px / c.width / scale);
      return v === expected[4 * (y * preview.width + x) + i % 4];
    });
    return { same, corner: data[3], ink: data.some((v, i) => i % 4 === 3 && v > 0) };
  }, { b64: bytes.toString('base64'), scale });
  assert.deepEqual(decoded, { same: true, corner: 0, ink: true },
    'PNG must contain the displayed art, centred on a transparent square rather than stretched');
}

test('pixel studio through the published entry point', { skip: process.env.CHROMA_BROWSER_TEST !== '1' }, async t => {
  const url = await serve(t);
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined, headless: true });
  t.after(() => browser.close());
  for (const [label, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 360, height: 780 }]]) {
    await t.test(label + ': preview without applying, export and recover', async t => {
      const phone = label === 'phone';
      const context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1,
        serviceWorkers: 'block', acceptDownloads: true });
      t.after(() => context.close());
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.locator('#ptLaunch').click();
      await page.locator('#ptStudio[open]').waitFor();
      await inputPng(page);
      await page.locator('#ptSize').selectOption('128');
      await page.locator('#ptPalette').selectOption('pico8');
      await selectAndRender(page, 32);
      await page.locator('#ptCompare').check();
      await page.locator('#ptWipe').fill('34');
      assert.equal(await page.locator('#ptOriginal').isVisible(), true);
      assert.equal(await page.locator('#ptDivider').evaluate(e => e.style.left), '34%');
      const old = await settings(page);

      const firstCard = await openGallery(page);
      const firstThumb = await thumbnail(firstCard);
      assert.ok(await page.locator('#ptPresetsGrid button[data-preset]').count() > 1);
      if (phone) await fits(page, ['#ptPresetsDialog', '#ptPresetsGrid']);
      if (phone) await page.locator('#ptPresetsClose').click();
      else await page.keyboard.press('Escape');
      await page.locator('#ptPresetsDialog').waitFor({ state: 'hidden' });
      assert.deepEqual(await settings(page), old, 'browsing/cancelling must not change sliders, source or canvas');
      assert.equal(await page.locator('#ptPresetsOpen').evaluate(e => e === document.activeElement), true);

      await inputPng(page, true);
      await selectAndRender(page, 32);
      const icon = await openGallery(page);
      const chosenThumb = await thumbnail(icon);
      assert.notEqual(chosenThumb, firstThumb, 'preset cards must render the current input, not canned thumbnails');
      await icon.click();
      await page.locator('#ptPresetsDialog').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#ptPhotoSize').inputValue(), '16');
      await page.waitForFunction(() => !document.querySelector('#ptPng').disabled && document.querySelector('#ptPixels').width === 16);
      assert.equal(await page.locator('#ptPixels').evaluate(c => c.toDataURL()), chosenThumb,
        'the selected preview must match the final conversion exactly');
      await pngExport(page);
      await page.locator('#ptSize').selectOption('4x');
      await pngExport(page, 4);

      await page.locator('#ptPhotoSize').selectOption('0');
      await page.waitForFunction(() => {
        const c = document.querySelector('#ptPixels');
        return !document.querySelector('#ptPng').disabled && c.width > c.height;
      });
      assert.equal(await page.locator('#ptSize').inputValue(), '128', 'recover the old export size');
      assert.equal(await page.locator('#ptPalette').inputValue(), 'pico8', 'recover the old palette');
      await page.locator('#ptDetect').click();
      await page.waitForFunction(() => !document.querySelector('#ptDetect').disabled && !document.querySelector('#ptPng').disabled);
      assert.equal(await page.locator('#ptPhotoSize').inputValue(), '0');
      if (phone) await fits(page, ['#ptStudio', '.ptLayout', '.ptTools']);
      assert.deepEqual(errors, []);
    });
  }
});
