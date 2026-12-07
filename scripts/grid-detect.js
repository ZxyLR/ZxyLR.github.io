/* Chroma pixel-grid detector.
 *
 * Adapted from the detection layer of Retro-Diffusion/pixel-art-fixer.
 * Copyright (c) 2026 Astropulse, LLC. MIT License.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * The port keeps the phase-invariant, consensus-first structure:
 *   - banded autocorrelation + comb-minus-anticomb
 *   - multi-lag boundary-run soft-GCD combs
 *   - drift-aware local cell counting
 *   - native 1px-grid guard
 *
 * It intentionally stops before reconstruction. Chroma already owns the
 * downscale, palette and export stages.
 */
(function (root) {
  'use strict';

  const MAX_SIDE = 1600;
  const MIN_STEP = 2.0;
  const MAX_STEP = 24.0;
  const STEP = 0.02;
  const MAX_LAG = 4;
  const COHERENCE = 7;
  const AGREE = 0.02;
  const SMALLEST_QUALIFIED = 0.78;

  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

  function nextPow2(n) {
    let p = 1;
    while (p < n) p <<= 1;
    return p;
  }

  function fft(re, im, inverse) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? 2 : -2) * Math.PI / len;
      const wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        const half = len >> 1;
        for (let j = 0; j < half; j++) {
          const ar = re[i + j], ai = im[i + j];
          const br = re[i + j + half] * cr - im[i + j + half] * ci;
          const bi = re[i + j + half] * ci + im[i + j + half] * cr;
          re[i + j] = ar + br; im[i + j] = ai + bi;
          re[i + j + half] = ar - br; im[i + j + half] = ai - bi;
          const tr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = tr;
        }
      }
    }
    if (inverse) {
      for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
    }
  }

  function resizeRGBA(data, w, h, maxSide) {
    const scale = Math.min(1, maxSide / Math.max(w, h));
    if (scale >= 0.9999) return { data, w, h, sx: 1, sy: 1, scale: 1 };
    const dw = Math.max(16, Math.round(w * scale));
    const dh = Math.max(16, Math.round(h * scale));
    const out = new Uint8ClampedArray(dw * dh * 4);
    for (let y = 0; y < dh; y++) {
      const y0 = Math.floor(y * h / dh), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / dh));
      for (let x = 0; x < dw; x++) {
        const x0 = Math.floor(x * w / dw), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / dw));
        let r = 0, g = 0, b = 0, a = 0, n = 0;
        for (let yy = y0; yy < y1; yy++) {
          const row = yy * w * 4;
          for (let xx = x0; xx < x1; xx++) {
            const p = row + xx * 4;
            r += data[p]; g += data[p + 1]; b += data[p + 2]; a += data[p + 3]; n++;
          }
        }
        const q = (y * dw + x) * 4;
        out[q] = r / n; out[q + 1] = g / n; out[q + 2] = b / n; out[q + 3] = a / n;
      }
    }
    return { data: out, w: dw, h: dh, sx: w / dw, sy: h / dh, scale };
  }

  function grayOf(data, w, h) {
    const g = new Float32Array(w * h);
    for (let i = 0, p = 0; i < g.length; i++, p += 4) {
      const a = data[p + 3] / 255;
      g[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) * a + 127.5 * (1 - a);
    }
    return g;
  }

  function median3(g, w, h) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    const med3 = (a, b, c) => (a < b ? (b < c ? b : (a < c ? c : a)) : (a < c ? a : (b < c ? c : b)));
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        tmp[row + x] = med3(x ? g[row + x - 1] : g[row + x], g[row + x], x + 1 < w ? g[row + x + 1] : g[row + x]);
      }
    }
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        out[row + x] = med3(y ? tmp[row - w + x] : tmp[row + x], tmp[row + x], y + 1 < h ? tmp[row + w + x] : tmp[row + x]);
      }
    }
    return out;
  }

  function quantize(g) {
    const q = new Float32Array(g.length);
    for (let i = 0; i < g.length; i++) q[i] = Math.round(g[i] / 12) * 12;
    return q;
  }

  function edgeMap(g, w, h, axis, order) {
    const out = new Float32Array(w * h);
    if (axis === 1) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          if (order === 1) {
            if (x + 1 < w) out[row + x] = Math.abs(g[row + x + 1] - g[row + x]);
          } else if (x > 0 && x + 1 < w) {
            out[row + x] = Math.abs(g[row + x + 1] - 2 * g[row + x] + g[row + x - 1]);
          }
        }
      }
    } else {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          if (order === 1) {
            if (y + 1 < h) out[row + x] = Math.abs(g[row + w + x] - g[row + x]);
          } else if (y > 0 && y + 1 < h) {
            out[row + x] = Math.abs(g[row + w + x] - 2 * g[row + x] + g[row - w + x]);
          }
        }
      }
    }
    return out;
  }

  function bandProfiles(feat, w, h, axis, band) {
    const lines = axis === 1 ? h : w;
    const extent = axis === 1 ? w : h;
    const nb = Math.max(1, Math.floor(lines / Math.max(1, band)));
    const profiles = [];
    for (let b = 0; b < nb; b++) profiles.push(new Float64Array(extent));
    for (let line = 0; line < nb * Math.max(1, band); line++) {
      const b = Math.min(nb - 1, Math.floor(line / Math.max(1, band)));
      if (axis === 1) {
        const row = line * w;
        for (let i = 0; i < extent; i++) profiles[b][i] += feat[row + i];
      } else {
        for (let i = 0; i < extent; i++) profiles[b][i] += feat[i * w + line];
      }
    }
    return profiles;
  }

  function bandAcf(profiles, n) {
    const ac = new Float64Array(n);
    const nfft = nextPow2(Math.max(2, n * 2));
    for (const prof of profiles) {
      let mean = 0;
      for (let i = 0; i < n; i++) mean += prof[i];
      mean /= Math.max(1, n);
      const re = new Float64Array(nfft), im = new Float64Array(nfft);
      for (let i = 0; i < n; i++) re[i] = prof[i] - mean;
      fft(re, im, false);
      for (let i = 0; i < nfft; i++) {
        const p = re[i] * re[i] + im[i] * im[i];
        re[i] = p; im[i] = 0;
      }
      fft(re, im, true);
      const a0 = Math.max(1e-12, re[0]);
      for (let l = 0; l < n; l++) ac[l] += re[l] / a0;
    }
    const nb = Math.max(1, profiles.length);
    const lags = new Float64Array(n);
    for (let l = 0; l < n; l++) lags[l] = 1;
    for (let l = 0; l < n; l++) {
      ac[l] = ac[l] / nb * (n / Math.max(1, n - l));
      if (l === 0) ac[0] = 1;
    }
    const a0 = Math.max(1e-12, ac[0]);
    for (let l = 0; l < n; l++) ac[l] /= a0;
    return ac;
  }

  function interp(arr, pos) {
    if (!(pos >= 0) || pos >= arr.length - 1) {
      const i = clamp(Math.floor(pos), 0, arr.length - 1);
      return arr[i] || 0;
    }
    const i = Math.floor(pos), f = pos - i;
    return arr[i] * (1 - f) + arr[i + 1] * f;
  }

  function combScore(ac, s, kMax = 24, k0 = 12) {
    const K = Math.min(kMax, Math.floor((ac.length - 2) / s));
    if (K < 2) return -1;
    let sum = 0, wsum = 0;
    for (let k = 1; k <= K; k++) {
      const w = Math.exp(-(k - 1) / k0);
      const pk = interp(ac, k * s);
      const tr = 0.5 * (interp(ac, (k - 0.5) * s) + interp(ac, (k + 0.5) * s));
      sum += w * (pk - tr); wsum += w;
    }
    return sum / wsum;
  }

  function combScores(ac, steps, kMax = 24, k0 = 12) {
    const out = new Float64Array(steps.length).fill(-1);
    for (let i = 0; i < steps.length; i++) out[i] = combScore(ac, steps[i], kMax, k0);
    return out;
  }

  function plainComb(ac, s, kMax = 16, k0 = 8) {
    const K = Math.min(kMax, Math.floor((ac.length - 2) / s));
    if (K < 1) return 0;
    let sum = 0, wsum = 0;
    for (let k = 1; k <= K; k++) {
      const w = Math.exp(-(k - 1) / k0);
      sum += w * interp(ac, k * s); wsum += w;
    }
    return sum / wsum;
  }

  function trainQuality(ac, s0, kMax = 20) {
    const n = ac.length;
    const K = Math.min(kMax, Math.floor((n - 3) / s0));
    if (K < 2) return 0;
    const res = [];
    let mass = 0, total = 0;
    for (let k = 1; k <= K; k++) {
      const c0 = k * s0;
      const r = Math.max(2, Math.floor(0.35 * s0));
      const lo = Math.max(1, Math.floor(c0 - r));
      const hi = Math.min(n - 2, Math.ceil(c0 + r));
      if (hi <= lo) continue;
      total++;
      let best = lo, bv = ac[lo];
      for (let i = lo + 1; i <= hi; i++) if (ac[i] > bv) { bv = ac[i]; best = i; }
      if (best <= lo || best >= hi || bv <= 0) continue;
      const d = (ac[best - 1] - ac[best + 1]) / (2 * (ac[best - 1] - 2 * ac[best] + ac[best + 1]) + 1e-12);
      const p = best + clamp(d, -1, 1);
      res.push((p - c0) / s0);
      mass += bv;
    }
    if (!res.length || !total) return 0;
    let rms = 0;
    for (const v of res) rms += v * v;
    rms = Math.sqrt(rms / res.length);
    return (mass / total) * Math.exp(-4 * rms);
  }

  function refineStep(ac, s0, kMax = 24) {
    const n = ac.length;
    const K = Math.min(kMax, Math.floor((n - 3) / s0));
    if (K < 2) return s0;
    const pos = [], ks = [], wts = [];
    for (let k = 1; k <= K; k++) {
      const c0 = k * s0;
      const r = Math.max(2, Math.floor(0.3 * s0));
      const lo = Math.max(1, Math.floor(c0 - r));
      const hi = Math.min(n - 2, Math.ceil(c0 + r));
      if (hi <= lo) continue;
      let best = lo, bv = ac[lo];
      for (let i = lo + 1; i <= hi; i++) if (ac[i] > bv) { bv = ac[i]; best = i; }
      if (best <= lo || best >= hi) continue;
      const den = ac[best - 1] - 2 * ac[best] + ac[best + 1];
      const d = den ? (ac[best - 1] - ac[best + 1]) / (2 * den) : 0;
      pos.push(best + clamp(d, -1, 1)); ks.push(k); wts.push(Math.max(ac[best], 1e-6));
    }
    if (pos.length < 2) return s0;
    let s = s0;
    for (let it = 0; it < 3; it++) {
      let num = 0, den = 0;
      const tol = Math.max(0.3 * s0, 1.5);
      for (let i = 0; i < pos.length; i++) {
        if (Math.abs(pos[i] - ks[i] * s) <= tol) {
          num += wts[i] * pos[i] * ks[i];
          den += wts[i] * ks[i] * ks[i];
        }
      }
      if (!den) break;
      s = num / den;
    }
    return (s >= 0.8 * s0 && s <= 1.25 * s0) ? s : s0;
  }

  function stepGrid(extent) {
    const max = Math.min(MAX_STEP, extent / 4);
    const steps = [];
    for (let s = MIN_STEP; s < max; s += STEP) steps.push(s);
    return steps;
  }

  function peakCandidates(score, n) {
    const peaks = [];
    for (let i = 1; i < n - 1; i++) {
      if (score[i] > score[i - 1] && score[i] >= score[i + 1]) peaks.push(i);
    }
    peaks.sort((a, b) => score[b] - score[a]);
    return peaks;
  }

  function axisEstimate(maps, axis, w, h) {
    const extent = axis === 1 ? w : h;
    const steps = stepGrid(extent);
    if (steps.length < 2) return { step: 4, candidates: [], ac: new Float64Array(Math.max(2, extent)) };
    const raw = new Float64Array(steps.length), acSum = new Float64Array(extent);
    const bandSizes = [12, 24, extent === (axis === 1 ? h : w) ? 0 : 0];
    const lines = axis === 1 ? h : w;
    const bands = [];
    for (const b of [12, 24, lines]) {
      if (b >= lines) bands.push({ band: lines, weight: 1 });
      else if (b >= 2) bands.push({ band: b, weight: b === 12 ? 0.5 : 1 });
    }
    for (const [feat, wgt] of maps) {
      for (const { band, weight } of bands) {
        const profiles = bandProfiles(feat, w, h, axis, band);
        const ac = bandAcf(profiles, extent);
        for (let i = 0; i < extent; i++) acSum[i] += wgt * weight * ac[i];
        const sc = combScores(ac, steps);
        for (let i = 0; i < steps.length; i++) raw[i] += wgt * weight * sc[i];
      }
    }
    // cepstrum vote from the primary (curvature) map
    try {
      const profiles = bandProfiles(maps[0][0], w, h, axis, 24);
      const c = bandCepstrum(profiles, extent);
      let maxRaw = 0;
      for (const v of raw) if (v > maxRaw) maxRaw = v;
      for (let i = 0; i < steps.length; i++) {
        const cz = Math.max(0, cepstrumScore(c, steps[i]));
        raw[i] += 0.1 * cz * Math.max(0, raw[i]) / Math.max(maxRaw, 1e-9);
      }
    } catch {}
    // subharmonic suppression, selection-only
    const sel = new Float64Array(steps.length);
    for (let i = 0; i < steps.length; i++) {
      let pen = 0;
      for (let m = 2; m <= 5; m++) {
        const sub = steps[i] / m;
        if (sub >= steps[0]) {
          const pos = (sub - steps[0]) / STEP;
          const v = interp(raw, clamp(pos, 0, raw.length - 1));
          if (v > pen) pen = v;
        }
      }
      sel[i] = raw[i] - 0.5 * Math.max(0, pen);
    }
    const peaks = peakCandidates(sel, sel.length).slice(0, 8);
    if (!peaks.length) {
      let best = 0; for (let i = 1; i < sel.length; i++) if (sel[i] > sel[best]) best = i;
      peaks.push(best);
    }
    const cands = peaks.map(i => {
      let d = 0;
      if (i > 0 && i + 1 < raw.length) {
        const den = raw[i - 1] - 2 * raw[i] + raw[i + 1];
        if (Math.abs(den) > 1e-12) d = clamp(0.5 * (raw[i - 1] - raw[i + 1]) / den, -1, 1);
      }
      return { step: refineStep(acSum, steps[i] + d * STEP), score: sel[i] };
    });
    // rational-alias disambiguation
    if (cands.length >= 2 && cands[1].score >= 0.85 * cands[0].score) {
      const top = cands.filter(c => c.score >= 0.85 * cands[0].score).slice(0, 3);
      let best = 0, bestQ = -1;
      for (let i = 0; i < top.length; i++) {
        const q = trainQuality(acSum, top[i].step);
        const z = top[i].score * (0.1 + q);
        if (z > bestQ) { bestQ = z; best = i; }
      }
      if (best) {
        const chosen = top[best];
        cands.splice(0, cands.length, chosen, ...cands.filter(c => c !== chosen));
      }
    }
    return { step: cands[0].step, candidates: cands, ac: acSum };
  }

  function bandCepstrum(profiles, n) {
    const nfft = nextPow2(Math.max(2, n * 2));
    const logp = new Float64Array(nfft);
    for (const prof of profiles) {
      let mean = 0;
      for (let i = 0; i < n; i++) mean += prof[i];
      mean /= Math.max(1, n);
      const re = new Float64Array(nfft), im = new Float64Array(nfft);
      for (let i = 0; i < n; i++) re[i] = prof[i] - mean;
      fft(re, im, false);
      for (let i = 0; i < nfft; i++) logp[i] += Math.log(re[i] * re[i] + im[i] * im[i] + 1e-6);
    }
    const c = new Float64Array(Math.max(1, n >> 1));
    const re = new Float64Array(nfft), im = new Float64Array(nfft);
    for (let i = 0; i < nfft; i++) { re[i] = logp[i] / Math.max(1, profiles.length); im[i] = 0; }
    fft(re, im, true);
    let mean = 0;
    for (let i = 0; i < c.length; i++) { c[i] = re[i]; mean += c[i]; }
    mean /= Math.max(1, c.length);
    const tmp = c.slice().sort((a, b) => a - b);
    const med = tmp[Math.floor(tmp.length / 2)] || 0;
    let std = 0;
    for (let i = 0; i < c.length; i++) { c[i] -= med; std += c[i] * c[i]; }
    std = Math.sqrt(std / Math.max(1, c.length)) + 1e-12;
    for (let i = 0; i < c.length; i++) c[i] /= std;
    return c;
  }

  function cepstrumScore(c, s) {
    const K = Math.min(6, Math.floor((c.length - 2) / s));
    if (K < 1) return 0;
    let sum = 0, wsum = 0;
    for (let k = 1; k <= K; k++) {
      const w = Math.exp(-(k - 1) / 3);
      sum += w * interp(c, k * s); wsum += w;
    }
    return sum / wsum;
  }

  function percentile95(values, max = 255) {
    const hist = new Uint32Array(256);
    let total = 0;
    for (const v of values) {
      if (v > 0) { hist[Math.min(255, Math.floor(v))]++; total++; }
    }
    if (!total) return 0;
    let acc = 0;
    const target = total * 0.95;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i + 0.5;
    }
    return 255;
  }

  function boundaryRows(data, w, h, axis) {
    const lines = axis === 1 ? h : w;
    const extent = axis === 1 ? w : h;
    if (extent < 4) return [];
    const diffW = extent - 1;
    const diff = new Float32Array(diffW * lines);
    if (axis === 1) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w - 1; x++) {
          const i = (row + x) * 4, j = i + 4;
          diff[y * diffW + x] = (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) + Math.abs(data[i + 3] - data[j + 3]) * 0.5) / 4;
        }
      }
    } else {
      for (let y = 0; y < h - 1; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const i = (row + x) * 4, j = i + w * 4;
          diff[x * diffW + y] = (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) + Math.abs(data[i + 3] - data[j + 3]) * 0.5) / 4;
        }
      }
    }
    // perpendicular coherence: 1x7 / 7x1 box average
    const smooth = new Float32Array(diff.length);
    const radius = 3;
    if (axis === 1) {
      for (let x = 0; x < diffW; x++) {
        let sum = 0;
        for (let y = 0; y <= Math.min(h - 1, radius); y++) sum += diff[y * diffW + x];
        for (let y = 0; y < h; y++) {
          smooth[y * diffW + x] = sum / Math.min(h, radius * 2 + 1);
          if (y + radius + 1 < h) sum += diff[(y + radius + 1) * diffW + x];
          if (y - radius >= 0) sum -= diff[(y - radius) * diffW + x];
        }
      }
    } else {
      for (let y = 0; y < diffW; y++) {
        let sum = 0;
        for (let x = 0; x <= Math.min(w - 1, radius); x++) sum += diff[x * diffW + y];
        for (let x = 0; x < w; x++) {
          smooth[x * diffW + y] = sum / Math.min(w, radius * 2 + 1);
          if (x + radius + 1 < w) sum += diff[(x + radius + 1) * diffW + y];
          if (x - radius >= 0) sum -= diff[(x - radius) * diffW + y];
        }
      }
    }
    const p95 = percentile95(smooth);
    const threshold = Math.max(20, 0.10 * p95);
    const rows = [];
    if (axis === 1) {
      for (let y = 0; y < h; y++) {
        const positions = [];
        for (let x = 0; x < diffW; x++) {
          const v = smooth[y * diffW + x];
          if (v <= threshold) continue;
          const l = x ? smooth[y * diffW + x - 1] : 0;
          const r = x + 1 < diffW ? smooth[y * diffW + x + 1] : 0;
          if (v > l && v >= r) {
            const den = l - 2 * v + r;
            const off = Math.abs(den) > 1e-6 ? 0.5 * (l - r) / den : 0;
            positions.push(x + clamp(off, -0.5, 0.5));
          }
        }
        if (positions.length >= 2) rows.push(positions);
      }
    } else {
      for (let x = 0; x < w; x++) {
        const positions = [];
        for (let y = 0; y < diffW; y++) {
          const v = smooth[x * diffW + y];
          if (v <= threshold) continue;
          const l = y ? smooth[x * diffW + y - 1] : 0;
          const r = y + 1 < diffW ? smooth[x * diffW + y + 1] : 0;
          if (v > l && v >= r) {
            const den = l - 2 * v + r;
            const off = Math.abs(den) > 1e-6 ? 0.5 * (l - r) / den : 0;
            positions.push(y + clamp(off, -0.5, 0.5));
          }
        }
        if (positions.length >= 2) rows.push(positions);
      }
    }
    return rows;
  }

  function lagRuns(rows, maxLag = MAX_LAG) {
    const runs = [];
    for (const pos of rows) {
      for (let lag = 1; lag <= maxLag && lag < pos.length; lag++) {
        for (let i = 0; i + lag < pos.length; i++) {
          const d = pos[i + lag] - pos[i];
          if (d >= 2 && d <= 64) runs.push(d);
        }
      }
    }
    return runs;
  }

  function runHistogram(runs, bin = 0.25, max = 64) {
    const nb = Math.floor(max / bin) + 1;
    const hist = new Float64Array(nb);
    for (const r of runs) hist[Math.min(nb - 1, Math.floor(r / bin))]++;
    const centers = new Float64Array(nb);
    for (let i = 0; i < nb; i++) centers[i] = (i + 0.5) * bin;
    return { hist, centers, total: runs.length };
  }

  function runComb(runs, s) {
    const { hist, centers, total } = runHistogram(runs);
    if (!total) return 0;
    let sum = 0;
    for (let i = 0; i < centers.length; i++) sum += hist[i] * Math.cos(2 * Math.PI * centers[i] / s);
    return sum / total;
  }

  function runCombGrid(runs, steps) {
    const { hist, centers, total } = runHistogram(runs);
    const out = new Float64Array(steps.length);
    if (!total) return out;
    for (let j = 0; j < steps.length; j++) {
      let sum = 0;
      for (let i = 0; i < centers.length; i++) {
        if (hist[i]) sum += hist[i] * Math.cos(2 * Math.PI * centers[i] / steps[j]);
      }
      out[j] = sum / total;
    }
    return out;
  }

  function refineRuns(runs, s) {
    if (!runs.length) return s;
    const hist = runHistogram(runs, 0.05);
    let best = s, bestV = -Infinity;
    for (let f = 0.94 * s; f <= 1.06 * s; f += 0.002) {
      let sum = 0;
      for (let i = 0; i < hist.centers.length; i++) {
        if (!hist.hist[i]) continue;
        const k = hist.centers[i] / s;
        sum += hist.hist[i] * k * Math.cos(2 * Math.PI * hist.centers[i] / f);
      }
      if (sum > bestV) { bestV = sum; best = f; }
    }
    for (let it = 0; it < 2; it++) {
      let num = 0, den = 0;
      for (const r of runs) {
        const k = Math.round(r / best);
        if (k < 1) continue;
        const res = Math.abs(r - k * best);
        const w = clamp(1 - res / (0.30 * best), 0, 1) * k;
        num += w * k * r; den += w * k * k;
      }
      if (!den) break;
      best = num / den;
    }
    return best;
  }

  function tilePeak(runs, s0) {
    if (runs.length < 350) return null;
    const hist = runHistogram(runs, 0.05);
    // Evaluate occupied bins in the original order so floating-point ties and
    // the chosen grid remain unchanged.
    const occupied = [];
    for (let j = 0; j < hist.hist.length; j++) if (hist.hist[j]) occupied.push(j);
    let bestI = -1, bestV = 0.12;
    const count = Math.floor((1.13 * s0 - 0.87 * s0) / 0.005);
    for (let i = 0; i <= count; i++) {
      const s = 0.87 * s0 + i * 0.005;
      if (s > 1.13 * s0) break;
      let sum = 0;
      for (const j of occupied) sum += hist.hist[j] * Math.cos(2 * Math.PI * hist.centers[j] / s);
      sum /= hist.total || 1;
      if (sum > bestV) { bestV = sum; bestI = i; }
    }
    if (bestI <= 0 || bestI >= count) return null;
    return 0.87 * s0 + bestI * 0.005;
  }

  function integrateStep(rows, nPerp, nScan, s0) {
    if (!s0 || rows.length < 2) return s0;
    const inv = [];
    for (const [tp, tsc] of [[3, 3], [5, 5], [1, 8]]) {
      const ye = [], xe = [];
      for (let i = 0; i <= tp; i++) ye.push(i * nPerp / tp);
      for (let j = 0; j <= tsc; j++) xe.push(j * nScan / tsc);
      for (let i = 0; i < tp; i++) {
        for (let j = 0; j < tsc; j++) {
          const localRows = [];
          for (let line = 0; line < rows.length; line++) {
            if (line < ye[i] || line >= ye[i + 1]) continue;
            const row = rows[line];
            const kept = [];
            for (const p of row) if (p >= xe[j] && p < xe[j + 1]) kept.push(p);
            if (kept.length >= 2) localRows.push(kept);
          }
          if (localRows.length < 2) continue;
          const runs = lagRuns(localRows);
          const s = tilePeak(runs, s0);
          if (s != null) inv.push(1 / s);
        }
      }
    }
    if (!inv.length) return s0;
    let sum = 0;
    for (const v of inv) sum += v;
    return inv.length / sum;
  }

  function runlengths(data, w, h) {
    const steps = [];
    for (let s = 2.05; s < 26; s += 0.01) steps.push(s);
    const axes = {};
    for (const axis of [1, 0]) {
      const rows = boundaryRows(data, w, h, axis);
      const runs = lagRuns(rows);
      const scores = runCombGrid(runs, steps);
      let best = -1, peak = -Infinity;
      const peaks = [];
      for (let i = 1; i < scores.length - 1; i++) {
        if (scores[i] > scores[i - 1] && scores[i] >= scores[i + 1]) {
          peaks.push(i);
          if (scores[i] > peak) { peak = scores[i]; best = i; }
        }
      }
      let s = best >= 0 ? steps[best] : null;
      if (s != null && peak > 0) {
        // Prefer the largest near-tied peak with fundamental run support.
        const total = runs.length || 1;
        const tied = peaks.filter(i => scores[i] >= 0.70 * peak).sort((a, b) => steps[b] - steps[a]);
        for (const i of tied) {
          const cand = steps[i];
          let mass = 0;
          const tol = Math.max(0.6, 0.18 * cand);
          for (const r of runs) if (Math.abs(r - cand) < tol) mass++;
          if (mass / total >= 0.04) { s = cand; break; }
        }
        s = refineRuns(runs, s);
      }
      axes[axis === 1 ? 'x' : 'y'] = {
        step: s,
        score: peak > 0 ? peak : 0,
        rows, runs,
        candidates: peaks.slice(0, 8).map(i => ({ step: steps[i], score: scores[i] }))
      };
    }
    if (axes.x.step) axes.x.step = integrateStep(axes.x.rows, h, w, axes.x.step);
    if (axes.y.step) axes.y.step = integrateStep(axes.y.rows, w, h, axes.y.step);
    if (axes.x.step && axes.y.step) {
      const rel = Math.abs(axes.x.step - axes.y.step) / (0.5 * (axes.x.step + axes.y.step));
      if (rel < 0.085 || (rel < 0.15 && Math.max(axes.x.score, axes.y.score) < 0.15)) {
        const pooled = 2 / (1 / axes.x.step + 1 / axes.y.step);
        axes.x.step = axes.y.step = pooled;
      }
    }
    return axes;
  }

  function selfsim(g, w, h) {
    // Feature: gradient magnitude.
    const f = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const dx = x ? Math.abs(g[row + x] - g[row + x - 1]) : 0;
        const dy = y ? Math.abs(g[row + x] - g[row - w + x]) : 0;
        f[row + x] = dx + dy;
      }
    }
    const result = {};
    for (const axis of [1, 0]) {
      const extent = axis === 1 ? w : h;
      const lines = axis === 1 ? h : w;
      const tmax = Math.min(72, Math.floor((axis === 1 ? w : h) / 3));
      const d = new Float64Array(tmax + 1);
      const stride = Math.max(1, Math.floor(w * h / 1200000));
      for (let t = 1; t <= tmax; t++) {
        let sum = 0, count = 0;
        if (axis === 1) {
          for (let y = 0; y < h; y += stride) {
            const row = y * w;
            for (let x = 0; x + t < w; x++) { sum += Math.abs(f[row + x] - f[row + x + t]); count++; }
          }
        } else {
          for (let y = 0; y + t < h; y += stride) {
            const a = y * w, b = (y + t) * w;
            for (let x = 0; x < w; x++) { sum += Math.abs(f[a + x] - f[b + x]); count++; }
          }
        }
        d[t] = count ? sum / count : 0;
      }
      let mean = 0;
      for (let t = 1; t <= tmax; t++) mean += d[t];
      mean /= Math.max(1, tmax);
      if (mean < 1e-9) { result[axis === 1 ? 'x' : 'y'] = { step: 8, score: 0, candidates: [] }; continue; }
      for (let t = 1; t <= tmax; t++) d[t] /= mean;
      const noise = medianAbsDiff2(d, tmax);
      const pGrid = [];
      const maxP = Math.min(24, extent / 4);
      for (let p = 1.7; p < maxP; p += 0.02) pGrid.push(p);
      const scores = new Float64Array(pGrid.length);
      for (let i = 0; i < pGrid.length; i++) {
        const p = pGrid[i];
        const K = Math.min(24, Math.floor(tmax / p - 0.5));
        if (K < 2) { scores[i] = -1e9; continue; }
        const cs = [];
        for (let k = 1; k <= K; k++) {
          const q = k * p;
          const rm = dBox(d, tmax, q, p);
          const rh1 = dBox(d, tmax, q - p / 2, p);
          const rh2 = dBox(d, tmax, q + p / 2, p);
          cs.push(0.5 * (rh1 + rh2) - rm);
        }
        let cm = 0, cv = 0;
        for (const v of cs) cm += v;
        cm /= cs.length;
        for (const v of cs) cv += (v - cm) * (v - cm);
        cv = Math.sqrt(cv / cs.length);
        const kpen = Math.min(1, (K - 1) / 3);
        scores[i] = kpen * cm * Math.sqrt(K) / (cv + 0.5 * noise + 1e-9);
      }
      const peaks = peakCandidates(scores, scores.length);
      let bestI = peaks[0] ?? 0;
      const smax = scores[bestI] || 0;
      const floor = Math.max(0.40 * smax, 4.0);
      const qual = peaks.filter(i => scores[i] >= floor);
      if (qual.length) bestI = qual.reduce((a, b) => pGrid[a] < pGrid[b] ? a : b);
      let changed = true;
      while (changed) {
        changed = false;
        for (const m of [6, 5, 4, 3, 2]) {
          const pf = pGrid[bestI] / m;
          if (pf < pGrid[0]) continue;
          const j0 = Math.round((pf - pGrid[0]) / 0.02);
          const rad = Math.max(4, Math.round(0.05 * pf / 0.02));
          const lo = Math.max(0, j0 - rad), hi = Math.min(scores.length, j0 + rad + 1);
          let j = lo;
          for (let i = lo + 1; i < hi; i++) if (scores[i] > scores[j]) j = i;
          if (scores[j] >= Math.max(0.45 * scores[bestI], 0.8 * 4.0)) { bestI = j; changed = true; break; }
        }
      }
      result[axis === 1 ? 'x' : 'y'] = {
        step: pGrid[bestI], score: scores[bestI] || 0,
        candidates: peaks.slice(0, 8).map(i => ({ step: pGrid[i], score: scores[i] }))
      };
    }
    return result;
  }

  function medianAbsDiff2(d, n) {
    const vals = [];
    for (let i = 2; i <= n; i++) vals.push(Math.abs(d[i] - 2 * d[i - 1] + d[i - 2]));
    if (!vals.length) return 0;
    vals.sort((a, b) => a - b);
    return vals[Math.floor(vals.length / 2)] + 1e-9;
  }

  function dBox(d, tmax, q, p) {
    // Average of the normalized curve over [q-p/2, q+p/2], linear interp.
    const lo = Math.max(1, q - p / 2), hi = Math.min(tmax, q + p / 2);
    if (hi <= lo) return interp(d, clamp(q, 1, tmax));
    const steps = Math.max(1, Math.ceil(hi - lo));
    let sum = 0;
    for (let i = 0; i <= steps; i++) sum += interp(d, lo + (hi - lo) * i / steps);
    return sum / (steps + 1);
  }

  function median(values) {
    const a = values.slice().sort((x, y) => x - y);
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
  }

  function cropFeature(feat, w, h, axis, a, b) {
    const len = b - a;
    if (axis === 1) {
      const out = new Float32Array(len * h);
      for (let y = 0; y < h; y++) {
        const src = y * w + a, dst = y * len;
        for (let i = 0; i < len; i++) out[dst + i] = feat[src + i];
      }
      return { data: out, w: len, h };
    }
    const out = new Float32Array((len) * w);
    for (let y = 0; y < len; y++) {
      const src = (a + y) * w, dst = y * w;
      for (let x = 0; x < w; x++) out[dst + x] = feat[src + x];
    }
    return { data: out, w, h: len };
  }

  function localCount(maps, axis, w, h, s0) {
    const extent = axis === 1 ? w : h;
    const uniform = extent / s0;
    const nw = clamp(Math.round(extent / (14 * s0)), 1, 8);
    if (nw < 2 || uniform < 96) return uniform;
    const edges = [];
    for (let i = 0; i <= nw; i++) edges.push(Math.round(i * extent / nw));
    let total = 0;
    for (let wi = 0; wi < nw; wi++) {
      const a = edges[wi], b = edges[wi + 1];
      const len = b - a;
      if (len < 8) { total += len / s0; continue; }
      const ac = new Float64Array(len);
      for (const [feat, wgt] of maps) {
        const slice = cropFeature(feat, w, h, axis, a, b);
        const lines = axis === 1 ? h : w;
        for (const band of [24, lines]) {
          const profiles = bandProfiles(slice.data, slice.w, slice.h, axis, band);
          const one = bandAcf(profiles, len);
          const bw = band === 24 && lines > 24 ? 1 : 1;
          for (let i = 0; i < len; i++) ac[i] += wgt * bw * one[i];
        }
      }
      const global = combScore(ac, s0, 12, 8);
      const scan = [];
      for (let s = s0 * 0.85; s <= s0 * 1.18; s += 0.01) scan.push(s);
      let best = scan[0], bestScore = -Infinity;
      for (const s of scan) {
        const v = combScore(ac, s, 12, 8);
        if (v > bestScore) { bestScore = v; best = s; }
      }
      let local;
      if (bestScore > Math.max(1.6 * Math.max(global, 0), 0.02)) local = refineStep(ac, best, 12);
      else local = refineStep(ac, s0, 10);
      local = clamp(local, 0.82 * s0, 1.2 * s0);
      total += len / local;
    }
    return Math.abs(total - uniform) >= 2.5 ? total : uniform;
  }

  function phaseCount(maps, axis, w, h, step) {
    const extent = axis === 1 ? w : h;
    if (extent < 8 || step < 1.5) return null;
    const dmap = maps[maps.length - 1][0];
    const prof = new Float64Array(extent);
    if (axis === 1) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let y = 0; y < h; y++) sum += dmap[y * w + x];
        prof[x] = sum;
      }
    } else {
      for (let y = 0; y < h; y++) {
        let sum = 0;
        for (let x = 0; x < w; x++) sum += dmap[y * w + x];
        prof[y] = sum;
      }
    }
    let mean = 0;
    for (let i = 0; i < extent; i++) mean += prof[i];
    mean /= extent;
    for (let i = 0; i < extent; i++) prof[i] -= mean;
    const sigma = 2.5 * step;
    const half = Math.min(Math.max(Math.round(3 * sigma), Math.round(step * 2)), Math.floor(extent / 2));
    const re = new Float64Array(extent), im = new Float64Array(extent);
    for (let i = 0; i < extent; i++) {
      let sr = 0, si = 0;
      for (let t = -half; t <= half; t++) {
        const j = i + t;
        if (j < 0 || j >= extent) continue;
        const win = Math.exp(-0.5 * (t / sigma) ** 2);
        const angle = -2 * Math.PI * t / step;
        sr += prof[j] * win * Math.cos(angle);
        si += prof[j] * win * Math.sin(angle);
      }
      re[i] = sr; im[i] = si;
    }
    const theta = new Float64Array(extent), mag = new Float64Array(extent);
    let maxMag = 0;
    for (let i = 0; i < extent; i++) {
      theta[i] = Math.atan2(im[i], re[i]);
      mag[i] = Math.hypot(re[i], im[i]);
      if (mag[i] > maxMag) maxMag = mag[i];
    }
    if (maxMag <= 1e-12) return null;
    let coherence = 0;
    for (let i = 0; i < extent; i++) coherence += mag[i] / maxMag;
    coherence /= extent;
    const inc = 2 * Math.PI / step;
    let span = inc;
    for (let i = 1; i < extent; i++) {
      let d = theta[i] - theta[i - 1] - inc;
      d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      span += d + inc;
    }
    return { count: span / (2 * Math.PI), coherence };
  }

  function sizeClose(a, b) {
    const tolC = Math.max(1, Math.round(0.01 * b.cols));
    const tolR = Math.max(1, Math.round(0.01 * b.rows));
    return Math.abs(a.cols - b.cols) <= tolC && Math.abs(a.rows - b.rows) <= tolR;
  }

  function reconcileAxisStep(sSmall, sBig, acSmall) {
    for (const m of [2, 3]) {
      if (Math.abs(sBig / sSmall - m) <= 0.06 * m) {
        const pcBig = plainComb(acSmall, sBig);
        const pcSmall = plainComb(acSmall, sSmall);
        if (pcBig >= 0.55 * pcSmall && pcBig > 0) return refineStep(acSmall, sBig);
      }
    }
    return sSmall;
  }

  // Port of autocorr.detect's cross-axis reconciliation and square-pair
  // arbitration. The per-axis ACF sometimes keeps a strong rational alias
  // (e.g. koi x picks 11.30 while the real lattice is 10.93); the other
  // axis plus the runner-up candidate list is the cheapest way to break it.
  function pairAcAxes(ax, ay) {
    let sx = ax.step, sy = ay.step;
    if (sx < sy) sx = reconcileAxisStep(sx, sy, ax.ac);
    else if (sy < sx) sy = reconcileAxisStep(sy, sx, ay.ac);

    if (Math.abs(Math.log(sx / sy)) > 0.08) {
      const zx0 = Math.max(...ax.candidates.map(c => c.score || 0), 0);
      const zy0 = Math.max(...ay.candidates.map(c => c.score || 0), 0);
      let best = null, bestSum = 0;
      for (const c1 of ax.candidates.slice(0, 6)) {
        for (const c2 of ay.candidates.slice(0, 6)) {
          if (Math.abs(Math.log(c1.step / c2.step)) > 0.08) continue;
          if (c1.score < 0.6 * zx0 || c2.score < 0.6 * zy0) continue;
          const sum = c1.score + c2.score;
          if (sum > bestSum) { bestSum = sum; best = { sx: c1.step, sy: c2.step }; }
        }
      }
      if (best && (Math.abs(Math.log(best.sx / sx)) > 1e-6 || Math.abs(Math.log(best.sy / sy)) > 1e-6)) {
        sx = refineStep(ax.ac, best.sx);
        sy = refineStep(ay.ac, best.sy);
      }
    }

    if (Math.abs(Math.log(sx / sy)) > 0.05 && Math.abs(Math.log(sx / sy)) <= 0.13) {
      const zx0 = Math.max(...ax.candidates.map(c => c.score || 0), 0);
      const zy0 = Math.max(...ay.candidates.map(c => c.score || 0), 0);
      const pull = (cands, z0, other) => {
        let b = null;
        for (const c of cands.slice(0, 6)) {
          if (Math.abs(Math.log(c.step / other)) <= 0.08 && c.score >= 0.3 * z0 && (!b || c.score > b.score)) b = c;
        }
        return b;
      };
      const moveY = pull(ay.candidates, zy0, sx);
      const moveX = pull(ax.candidates, zx0, sy);
      if (moveY && zx0 + (moveY.score || 0) >= zy0 + (moveX ? moveX.score : -1e9)) {
        const s = refineStep(ay.ac, moveY.step);
        sy = Math.abs(Math.log(s / moveY.step)) < 0.04 ? s : moveY.step;
      } else if (moveX) {
        const s = refineStep(ax.ac, moveX.step);
        sx = Math.abs(Math.log(s / moveX.step)) < 0.04 ? s : moveX.step;
      }
    }
    return { sx, sy };
  }

  function roundEven(x) {
    const f = Math.floor(x), frac = x - f;
    if (Math.abs(frac - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1;
    return Math.round(x);
  }

  function propose(ax, ay, mapsX, mapsY, w, h) {
    const cols = Math.max(1, Math.round(localCount(mapsX, 1, w, h, ax.step)));
    const rows = Math.max(1, Math.round(localCount(mapsY, 0, w, h, ay.step)));
    return {
      cols, rows,
      stepX: w / cols,
      stepY: h / rows,
      score: Math.min(ax.score ?? 0, ay.score ?? 0)
    };
  }

  // Lightweight port of the reference CellVarContrast: real pixel cells are
  // near-uniform inside and strongly different across boundaries, so the
  // ratio (between-cell variance / within-cell variance) is large for pixel
  // art and small for photographs. Sampling keeps this under a few ms.
  function cellContrast(data, w, h, stepX, stepY, samples = 600) {
    if (!(stepX > 1.2 && stepY > 1.2)) return 0;
    const cols = Math.max(1, Math.floor(w / stepX));
    const rows = Math.max(1, Math.floor(h / stepY));
    const want = Math.min(samples, cols * rows);
    let seed = 1103515245;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const inner = [], means = [];
    const innerN = Math.min(9, Math.max(4, Math.floor(Math.min(stepX, stepY) / 2)));
    for (let k = 0; k < want; k++) {
      const cx = Math.min(cols - 1, Math.floor(rnd() * cols));
      const cy = Math.min(rows - 1, Math.floor(rnd() * rows));
      const x0 = Math.round(cx * stepX), y0 = Math.round(cy * stepY);
      const x1 = Math.min(w, Math.round((cx + 1) * stepX));
      const y1 = Math.min(h, Math.round((cy + 1) * stepY));
      if (x1 - x0 < 2 || y1 - y0 < 2) continue;
      let sr = 0, sg = 0, sb = 0, n = 0, acc = 0;
      for (let j = 0; j < innerN; j++) {
        const y = Math.min(y1 - 1, y0 + Math.floor(((j + 0.5) * (y1 - y0)) / innerN));
        for (let i = 0; i < innerN; i++) {
          const x = Math.min(x1 - 1, x0 + Math.floor(((i + 0.5) * (x1 - x0)) / innerN));
          const p = (y * w + x) * 4;
          const r = data[p], g = data[p + 1], b = data[p + 2];
          sr += r; sg += g; sb += b; n++;
        }
      }
      if (!n) continue;
      const mr = sr / n, mg = sg / n, mb = sb / n;
      for (let j = 0; j < innerN; j++) {
        const y = Math.min(y1 - 1, y0 + Math.floor(((j + 0.5) * (y1 - y0)) / innerN));
        for (let i = 0; i < innerN; i++) {
          const x = Math.min(x1 - 1, x0 + Math.floor(((i + 0.5) * (x1 - x0)) / innerN));
          const p = (y * w + x) * 4;
          const dr = data[p] - mr, dg = data[p + 1] - mg, db = data[p + 2] - mb;
          acc += dr * dr + dg * dg + db * db;
        }
      }
      inner.push(acc / (n * 3));
      means.push([mr, mg, mb]);
    }
    if (inner.length < 12) return 0;
    let vi = 0;
    for (const v of inner) vi += v;
    vi /= inner.length;
    let gm = [0, 0, 0];
    for (const m of means) { gm[0] += m[0]; gm[1] += m[1]; gm[2] += m[2]; }
    gm = gm.map(v => v / means.length);
    let vb = 0;
    for (const m of means) {
      const dr = m[0] - gm[0], dg = m[1] - gm[1], db = m[2] - gm[2];
      vb += dr * dr + dg * dg + db * db;
    }
    vb /= means.length * 3;
    return vb / Math.max(1, vi);
  }

  function nativeEdgeDensity(data, w, h) {
    let changed = 0, total = 0;
    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (x) {
          const p = row + x * 4, q = p - 4;
          if (Math.abs(data[p] - data[q]) + Math.abs(data[p + 1] - data[q + 1]) + Math.abs(data[p + 2] - data[q + 2]) > 24) changed++;
        }
        total++;
      }
    }
    return total ? changed / total : 0;
  }

  function nativeColorCount(data, w, h, cap) {
    const seen = new Set();
    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      for (let x = 0; x < w; x++) {
        const i = row + x * 4;
        if (!data[i + 3]) continue;
        seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
        if (seen.size > cap) return seen.size;
      }
    }
    return seen.size;
  }

  function nativeResult(width, height, t0, consensus = 'native:1px') {
    return {
      stepX: 1, stepY: 1, cols: width, rows: height,
      confidence: 'high', consensus, candidates: [], detected: true,
      scale: 1, timings: now() - t0
    };
  }

  // A photograph has no repeated cell lattice: the banded ACF peak train is
  // essentially flat and the colour-boundary comb finds nothing. Reporting a
  // grid here would silently mangle the preview, so say so instead.
  function noLatticeResult(width, height, t0, scores) {
    return {
      stepX: 1, stepY: 1, cols: width, rows: height,
      confidence: 'none', consensus: 'no-lattice', candidates: [], detected: false,
      scores, scale: 1, timings: now() - t0
    };
  }

  function detectGrid(rgba, width, height, options = {}) {
    const t0 = now();
    if (Math.max(width, height) <= 64) return nativeResult(width, height, t0);
    if (Math.max(width, height) <= 768) {
      const density = nativeEdgeDensity(rgba, width, height);
      const colors = nativeColorCount(rgba, width, height, 1024);
      if ((Math.max(width, height) <= 160 && density >= 0.08 && colors <= 1024) || (density >= 0.18 && colors <= 512)) {
        return nativeResult(width, height, t0);
      }
    }
    const ds = resizeRGBA(rgba, width, height, options.maxSide || MAX_SIDE);
    const g = grayOf(ds.data, ds.w, ds.h);
    const q = quantize(median3(g, ds.w, ds.h));
    const mapsX = [[edgeMap(g, ds.w, ds.h, 1, 2), 1], [edgeMap(q, ds.w, ds.h, 1, 1), 0.7]];
    const mapsY = [[edgeMap(g, ds.w, ds.h, 0, 2), 1], [edgeMap(q, ds.w, ds.h, 0, 1), 0.7]];    const ax = axisEstimate(mapsX, 1, ds.w, ds.h);
    const ay = axisEstimate(mapsY, 0, ds.w, ds.h);
    const paired = pairAcAxes(ax, ay);
    const acCols = Math.max(1, Math.round(localCount(mapsX, 1, ds.w, ds.h, paired.sx)));
    const acRows = Math.max(1, Math.round(localCount(mapsY, 0, ds.w, ds.h, paired.sy)));
    const ac = {
      cols: acCols, rows: acRows,
      stepX: ds.w / acCols, stepY: ds.h / acRows,
      score: Math.min(ax.candidates[0]?.score ?? 0, ay.candidates[0]?.score ?? 0),
      step: paired.sx
    };
    const rlAxes = runlengths(ds.data, ds.w, ds.h);
    let rl;
    if (rlAxes.x.step && rlAxes.y.step) {
      // Reference runlengths returns integer counts from the integrated
      // step. Applying localCount here as well double-counts drift.
      const rlCols = Math.max(1, Math.round(ds.w / rlAxes.x.step));
      const rlRows = Math.max(1, Math.round(ds.h / rlAxes.y.step));
      rl = {
        cols: rlCols, rows: rlRows,
        stepX: ds.w / rlCols, stepY: ds.h / rlRows,
        score: Math.min(rlAxes.x.score ?? 0, rlAxes.y.score ?? 0),
        step: rlAxes.x.step
      };
    } else {
      rl = { ...ac, score: 0 };
    }
    const acScore = Math.max(ax.candidates[0]?.score ?? 0, ay.candidates[0]?.score ?? 0);
    const rlScore = Math.max(rlAxes.x?.score ?? 0, rlAxes.y?.score ?? 0);
    // A hand-authored pixel grid is periodic along *both* axes. Photography
    // often produces a strong peak on one axis only, so the gate looks at the
    // weaker axis too instead of letting a single lucky axis through.
    const acWeak = Math.min(ax.candidates[0]?.score ?? 0, ay.candidates[0]?.score ?? 0);
    const rlWeak = Math.min(rlAxes.x?.score ?? 0, rlAxes.y?.score ?? 0);
    if (acScore < 0.18 && rlScore < 0.06) {
      return noLatticeResult(width, height, t0, { ac: +acScore.toFixed(3), rl: +rlScore.toFixed(3) });
    }
    if (acWeak < 0.30 && rlWeak < 0.10) {
      return noLatticeResult(width, height, t0, { ac: +acWeak.toFixed(3), rl: +rlWeak.toFixed(3) });
    }
    let cols = Math.max(1, median([ac.cols, rl.cols]));
    let rows = Math.max(1, median([ac.rows, rl.rows]));
    let consensus = 'median:ac+rl', confidence = 'low';
    const dc = Math.abs(ac.cols - rl.cols), dr = Math.abs(ac.rows - rl.rows);
    if (sizeClose(ac, rl) && (rl.score ?? 0) >= 0.30) {
      if (dc >= 2 || dr >= 2) {
        // ACF and runlengths are both near the same lattice but disagree by
        // more than rounding. The finer count over-splits clean cells, so
        // take the coarser of the two when the boundary comb is strong.
        cols = Math.max(1, Math.min(ac.cols, rl.cols));
        rows = Math.max(1, Math.min(ac.rows, rl.rows));
        consensus = 'fast:ac+rl(S,coarse)';
      } else {
        cols = Math.max(1, roundEven((ac.cols + rl.cols) / 2));
        rows = Math.max(1, roundEven((ac.rows + rl.rows) / 2));
        consensus = 'fast:ac+rl(S)';
      }
      confidence = 'high';
    } else if ((rl.score ?? 0) < 0.30) {
      // Weak boundary evidence: keep the reconciled ACF answer instead of
      // averaging it with a noisy comb.
      cols = ac.cols; rows = ac.rows;
      consensus = 'ac:rl-weak';
      confidence = 'low';
    } else if ((ac.score ?? 0) >= 1.25 * (rl.score ?? 0)) {
      // Strong ACF + weak comb disagreement: the banded ACF has the cleaner
      // peak train, and averaging only pulls the count off by a cell.
      cols = ac.cols; rows = ac.rows;
      consensus = 'ac:acf-strong';
      confidence = 'medium';
    } else {
      const tolC4 = Math.max(3, Math.round(0.04 * Math.min(ac.cols, rl.cols)));
      const tolR4 = Math.max(3, Math.round(0.04 * Math.min(ac.rows, rl.rows)));
      confidence = (dc <= tolC4 && dr <= tolR4) ? 'medium' : 'low';
    }
    // Pseudo-pixel cells are near-square. If the two axes landed within a
    // couple of percent but not close enough for the count mediation above,
    // pool the steps to the harmonic mean (preserves cell count) and re-round.
    // Larger disagreements are left alone: they usually mean one axis found
    // a rational alias or a genuinely non-square source.
    const outStepX = ds.w / cols, outStepY = ds.h / rows;
    const cellAspect = outStepX / outStepY;
    // Authored pixel art uses square (or near-square) cells. A wildly
    // rectangular cell means one axis latched onto texture rather than a grid.
    if (cellAspect < 0.7 || cellAspect > 1.43) {
      return noLatticeResult(width, height, t0, { ac: +acScore.toFixed(3), rl: +rlScore.toFixed(3), aspect: +cellAspect.toFixed(2) });
    }
    const contrast = cellContrast(ds.data, ds.w, ds.h, outStepX, outStepY);
    // JPEG blockiness and other compression artefacts can form a convincing
    // 8 px lattice while every cell still contains real detail. Genuine pixel
    // art keeps each cell flat, so a low between/within variance ratio means
    // there is no hand-authored grid to preserve.
    if (contrast > 0 && contrast < 1.7) {
      return noLatticeResult(width, height, t0, { ac: +acScore.toFixed(3), rl: +rlScore.toFixed(3), contrast: +contrast.toFixed(2) });
    }
    const axisRel = Math.abs(Math.log(outStepX / outStepY));
    if (axisRel > 0.02 && axisRel <= 0.08) {
      const s = 2 / (1 / outStepX + 1 / outStepY);
      cols = Math.max(2, roundEven(ds.w / s));
      rows = Math.max(2, roundEven(ds.h / s));
      consensus += '+square';
    }
    return {
      stepX: width / cols, stepY: height / rows, cols, rows,
      confidence, consensus, candidates: [ac, rl], detected: true,
      scores: { ac: +acScore.toFixed(3), rl: +rlScore.toFixed(3), contrast: +contrast.toFixed(2) },
      scale: ds.sx, timings: now() - t0,
      debug: options.debug ? { ac, rl } : undefined
    };
  }

  const api = { detectGrid, _internal: { grayOf, median3, edgeMap, quantize, axisEstimate, runlengths, selfsim, localCount, phaseCount, cellContrast } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ChromaGridDetect = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
