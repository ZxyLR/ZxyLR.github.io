/* Chroma Dedicated GIF Encoder Web Worker (v15 — shared gif-codec.js) */
"use strict";
importScripts('./gif-codec.js?v=15');

function encodePixels(rgba){
 const exact=new Map(),palette=[[0,0,0]],indexed=new Uint8Array(rgba.length/4);let transparent=false,overflow=false;
 for(let p=0;p<indexed.length;p++){
  const i=p*4;if(rgba[i+3]<128){transparent=true;continue}
  const key=rgba[i]*65536+rgba[i+1]*256+rgba[i+2];
  let entry=exact.get(key);
  if(entry===undefined){if(palette.length===256){overflow=true;break}entry=palette.length;exact.set(key,entry);palette.push([rgba[i],rgba[i+1],rgba[i+2]])}
  indexed[p]=entry;
 }
 if(!overflow){if(palette.length===1)palette.push([0,0,0]);return {indexed,palette,transparent}}
 const samples=Uint8Array.from(rgba),colors=gifCodec.quantize(samples,255),indices=gifCodec.applyPalette(samples,colors);
 for(let p=0;p<indices.length;p++){if(rgba[p*4+3]<128){transparent=true;indices[p]=0}else indices[p]++}
 return {indexed:indices,palette:[[0,0,0],...colors],transparent};
}

self.onmessage = function(e) {
  const { frames, delays, width, height } = e.data;
  try {
    const encoder = gifCodec.GIFEncoder();
    const count = frames.length;
    for (let i = 0; i < count; i++) {
      self.postMessage({ type: "progress", current: i + 1, total: count });
      const rgba = new Uint8ClampedArray(frames[i]);
      const data = encodePixels(rgba);
      encoder.writeFrame(data.indexed, width, height, {
        palette: data.palette,
        transparent: true,
        transparentIndex: 0,
        dispose: 2,
        delay: delays[i],
        repeat: 0
      });
    }
    encoder.finish();
    const out = encoder.bytesView().slice();
    self.postMessage({ type: "done", buffer: out.buffer }, [out.buffer]);
  } catch (err) {
    self.postMessage({ type: "error", message: err && err.message ? err.message : "GIF 编码失败" });
  }
};
