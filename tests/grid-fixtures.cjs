function hash(x, y, salt) {
  let n = Math.imul(x + 1, 0x85ebca6b) ^ Math.imul(y + 1, 0xc2b2ae35) ^ salt;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return (n ^ (n >>> 15)) >>> 0;
}

function fixture(name, w, h, step, kind) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = 4 * (y * w + x);
      let cx = Math.floor(x / step);
      let cy = Math.floor(y / step);
      if (kind === 'jitter') {
        cx = Math.floor((x + Math.sin(y / 80) * 2) / step);
        cy = Math.floor((y + Math.sin(x / 90) * 2) / step);
      }
      const v = hash(cx, cy, 817);
      data[p] = v & 255;
      data[p + 1] = (v >>> 8) & 255;
      data[p + 2] = (v >>> 16) & 255;
      data[p + 3] = kind === 'alpha' && (v & 3) === 0 ? 0 : 255;
    }
  }
  return {name,w,h,data};
}

function samples() {
  return [
    fixture('native',32,24,1,'plain'),
    fixture('pixel-8x',768,640,8,'plain'),
    fixture('jitter-10x',1200,900,10,'jitter'),
    fixture('transparent-6x',900,720,6,'alpha'),
    fixture('noise',960,720,1,'plain'),
  ];
}
module.exports = {samples};
