/* Chroma photo-to-texture sampling. No canvas/DOM dependency; straight RGBA8 in and out. */
(function (root) {
  'use strict';
  const MAX_OUTPUT = 2048;
  const INK = [32, 32, 40];

  function validateImage(image) {
    if (!image || !Number.isSafeInteger(image.width) || !Number.isSafeInteger(image.height) ||
        image.width < 1 || image.height < 1 || !image.data || image.data.BYTES_PER_ELEMENT !== 1 ||
        image.data.length !== image.width * image.height * 4) {
      throw new TypeError('Expected a non-empty RGBA8 image');
    }
  }
  function validateSize(w, h) {
    if (![w, h].every(n => Number.isInteger(n) && n >= 1 && n <= MAX_OUTPUT))
      throw new RangeError('Texture dimensions must be integers between 1 and ' + MAX_OUTPUT);
  }

  // Each destination pixel gets the exact source interval. Enlarging uses one nearest
  // texel, so an already reconstructed sprite does not gain intermediate colours.
  function intervals(start, extent, count) {
    const list = new Array(count);
    for (let i = 0; i < count; i++) {
      if (extent <= count) {
        const k = start + Math.floor((i + 0.5) * extent / count);
        list[i] = { lo: k, hi: k + 1, first: k, end: k + 1 };
      } else {
        const lo = start + i * extent / count, hi = start + (i + 1) * extent / count;
        list[i] = { lo, hi, first: Math.floor(lo), end: Math.ceil(hi) };
      }
    }
    return list;
  }
  const quant5 = v => Math.round(Math.round(v * 31 / 255) * 255 / 31);

  // Takes ownership of a fresh output buffer; apply alpha conversion before making
  // the edge mask. Never let hidden RGB turn into a black or coloured fringe.
  function apply(image, options) {
    const { width, height, data } = image;
    const binary = options.alpha === 'binary';
    const threshold = options.threshold == null ? 128 : options.threshold;
    if (binary && (!Number.isFinite(threshold) || threshold < 0 || threshold > 255))
      throw new RangeError('Alpha threshold must be between 0 and 255');
    const mask = options.outline ? new Uint8Array(width * height) : null;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (!a || (binary && a < threshold)) { data.fill(0, i, i + 4); continue; }
      if (binary) data[i + 3] = 255;
      if (options.rgb555) {
        data[i] = quant5(data[i]); data[i + 1] = quant5(data[i + 1]); data[i + 2] = quant5(data[i + 2]);
      }
      if (mask) mask[i / 4] = data[i + 3];
    }
    if (mask) {
      const ink = options.rgb555 ? INK.map(quant5) : INK;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const j = y * width + x;
        if (mask[j]) continue;
        const a = Math.max(x > 0 ? mask[j - 1] : 0, x + 1 < width ? mask[j + 1] : 0,
                           y > 0 ? mask[j - width] : 0, y + 1 < height ? mask[j + width] : 0);
        if (!a) continue;
        const i = j * 4;
        data[i] = ink[0]; data[i + 1] = ink[1]; data[i + 2] = ink[2]; data[i + 3] = a;
      }
    }
    return image;
  }

  // Public non-mutating postprocessing for already sampled output. Soft alpha is
  // the default. Optional effects: {alpha:'binary', threshold:128, rgb555, outline}.
  function finish(image, options = {}) {
    validateImage(image); validateSize(image.width, image.height);
    return apply({ width: image.width, height: image.height, data: new Uint8ClampedArray(image.data) }, options);
  }

  // Public non-mutating sampler. Keeps the entire integer ROI; contain centres it
  // in transparent margins, stretch fills both axes. An optional ink edge reserves
  // one texel on each side when both output dimensions allow it.
  function sample(image, width, height, options = {}) {
    validateImage(image); validateSize(width, height);
    const { x, y, w, h } = options.region || { x: 0, y: 0, w: image.width, h: image.height };
    if (![x, y, w, h].every(Number.isSafeInteger) || x < 0 || y < 0 ||
        w < 1 || h < 1 || x + w > image.width || y + h > image.height)
      throw new RangeError('Expected an integer region inside the source');
    const margin = options.outline && Math.min(width, height) >= 3 ? 1 : 0;
    const availW = width - margin * 2, availH = height - margin * 2;
    const scale = Math.min(availW / w, availH / h);
    const dw = options.fit === 'stretch' ? availW : Math.max(1, Math.min(availW, Math.round(w * scale)));
    const dh = options.fit === 'stretch' ? availH : Math.max(1, Math.min(availH, Math.round(h * scale)));
    const left = Math.floor((width - dw) / 2), top = Math.floor((height - dh) / 2);
    const xs = intervals(x, w, dw), ys = intervals(y, h, dh);
    const src = image.data, data = new Uint8ClampedArray(width * height * 4);
    for (let dy = 0; dy < dh; dy++) {
      const row = ys[dy];
      for (let dx = 0; dx < dw; dx++) {
        const col = xs[dx], j = ((top + dy) * width + left + dx) * 4;
        let r = 0, g = 0, b = 0, a = 0;
        // Integrate source pixel coverage, not just its centre. Working RGB is
        // premultiplied by alpha; divide once at the end to return straight RGB.
        for (let sy = row.first; sy < row.end; sy++) {
          const wy = Math.min(row.hi, sy + 1) - Math.max(row.lo, sy);
          let i = (sy * image.width + col.first) * 4;
          for (let sx = col.first; sx < col.end; sx++, i += 4) {
            const wa = src[i + 3] * wy * (Math.min(col.hi, sx + 1) - Math.max(col.lo, sx));
            a += wa; r += src[i] * wa; g += src[i + 1] * wa; b += src[i + 2] * wa;
          }
        }
        if (!a) continue;
        data[j] = r / a; data[j + 1] = g / a; data[j + 2] = b / a;
        data[j + 3] = a / ((row.hi - row.lo) * (col.hi - col.lo));
      }
    }
    return apply({ width, height, data }, options);
  }
  const api = Object.freeze({ sample, finish });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ChromaPixelConvert = api;
})(globalThis);
