/* ============================================================
 * Chroma · WebGL2 GPU Gradient Map Engine (v14)
 * Hardware-accelerated 1D LUT remap with automatic CPU fallback
 * and zero-copy GPU-to-Canvas2D blit for medium/large canvases.
 * ============================================================ */
(() => {
  "use strict";

  const VERT_SRC = `#version 300 es
  precision highp float;
  const vec2 POS[4] = vec2[4](
    vec2(-1.0, -1.0),
    vec2( 1.0, -1.0),
    vec2(-1.0,  1.0),
    vec2( 1.0,  1.0)
  );
  out vec2 vUv;
  void main() {
    vec2 p = POS[gl_VertexID];
    vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;
  uniform sampler2D uSrc;
  uniform sampler2D uLut;
  uniform float uOpaque;
  in vec2 vUv;
  out vec4 outColor;
  void main() {
    vec4 c = texture(uSrc, vUv);
    float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
    float idx = floor(clamp(luma, 0.0, 1.0) * 255.0 + 0.5);
    vec3 mapped = texture(uLut, vec2((idx + 0.5) / 256.0, 0.5)).rgb;
    outColor = vec4(mapped, mix(c.a, 1.0, uOpaque));
  }`;

  let glCanvas = null;
  let gl = null;
  let program = null;
  let vao = null;
  let srcTex = null;
  let lutTex = null;
  let uOpaqueLoc = null;
  let lastLutKey = '';
  let maxTexSize = 4096;
  let gpuBroken = false;

  function compile(ctx, type, src) {
    const sh = ctx.createShader(type);
    ctx.shaderSource(sh, src);
    ctx.compileShader(sh);
    if (!ctx.getShaderParameter(sh, ctx.COMPILE_STATUS)) {
      ctx.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initGL() {
    if (gpuBroken) return false;
    if (gl && !gl.isContextLost()) return true;
    try {
      glCanvas = document.createElement('canvas');
      gl = glCanvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      });
      if (!gl) { gpuBroken = true; return false; }

      glCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        gl = null;
        lastLutKey = '';
      });

      maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;

      const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) { gpuBroken = true; return false; }

      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gpuBroken = true;
        return false;
      }

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      srcTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

      lutTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lutTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

      gl.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program, 'uSrc'), 0);
      gl.uniform1i(gl.getUniformLocation(program, 'uLut'), 1);
      uOpaqueLoc = gl.getUniformLocation(program, 'uOpaque');
      lastLutKey = '';
      return true;
    } catch {
      gpuBroken = true;
      return false;
    }
  }

  function uploadLut(lutRGB, lutKey) {
    if (lutKey === lastLutKey) return;
    const rgba = new Uint8Array(256 * 4);
    for (let i = 0, s = 0, d = 0; i < 256; i++, s += 3, d += 4) {
      rgba[d]     = lutRGB[s];
      rgba[d + 1] = lutRGB[s + 1];
      rgba[d + 2] = lutRGB[s + 2];
      rgba[d + 3] = 255;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, lutTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    lastLutKey = lutKey;
  }

  /**
   * GPU-accelerated Canvas2D gradient remap.
   * Returns true if rendered on GPU, false if caller should fall back to CPU.
   */
  function remapCanvas(targetCtx, lutRGB, lutKey, w, h, opaque = false) {
    // For tiny pixel canvases (< 64x64), CPU Uint32Array is faster than texture upload
    if (w * h < 4096) return false;
    if (!initGL()) return false;
    if (w > maxTexSize || h > maxTexSize) return false;
    try {
      if (glCanvas.width !== w || glCanvas.height !== h) {
        glCanvas.width = w;
        glCanvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, targetCtx.canvas);

      uploadLut(lutRGB, lutKey);
      gl.uniform1f(uOpaqueLoc, opaque ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      targetCtx.save();
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.globalAlpha = 1;
      targetCtx.globalCompositeOperation = 'copy';
      targetCtx.drawImage(glCanvas, 0, 0, w, h);
      targetCtx.restore();
      return true;
    } catch {
      return false;
    }
  }

  window.ChromaGPU = {
    remapCanvas,
    isAvailable: () => initGL()
  };
})();
