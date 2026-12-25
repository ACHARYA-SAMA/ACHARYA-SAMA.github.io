/*
 * The hand tracker on a thread of its own, and off the graphics chip.
 *
 * MediaPipe uses WebGL for three small things: turning the picture round, cutting
 * out the hands, and reading those squares back. Every one of those reads makes
 * the graphics chip stop and wait, which on a laptop takes two frames out of
 * three away from whatever else is being drawn. So it gets a WebGL that is only
 * these three things, done here, by the processor.
 */
const nothing = () => {};
const REPLY = { 7938: "WebGL 2.0 (OpenGL ES 3.0)", 34921: 16, 3379: 4096, 34024: 4096, 3386: new Int32Array([4096, 4096]) };
const GL = { TEXTURE_2D: 3553, RGBA: 6408, UNSIGNED_BYTE: 5121, VERTEX_SHADER: 35633, FRAGMENT_SHADER: 35632, COMPILE_STATUS: 35713, LINK_STATUS: 35714, ACTIVE_UNIFORMS: 35718 };

function softly(canvas) {
  let unit = 0, program = null, target = null, buffer = null, view = [0, 0, 1, 1];
  const bound = [], attribs = [];
  const now = () => bound[unit];
  /** Where in the picture a pixel of the square comes from: a corner, a step to the right, a step up. */
  const mapping = (t) => {
    const p = attribs[0].data, q = attribs[1].data, u = program.values, m = u.transform_matrix, s = u.scale ?? [1, 1];
    const at = (i) => { const x = q[i * 2], y = q[i * 2 + 1]; if (!m) return [x, y]; const v = m[4] * x + m[5] * y + m[7]; return [m[0] * x + m[1] * y + m[3], program.source.includes("#define INPUT_STARTS_AT_BOTTOM") ? 1 - v : v]; };
    const P = (i) => [(p[i * 2] * s[0] * 0.5 + 0.5) * t.w, (p[i * 2 + 1] * s[1] * 0.5 + 0.5) * t.h], [a, b, c] = [P(0), P(1), P(2)], [ta, tb, tc] = [at(0), at(1), at(2)];
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - a[0], vy = c[1] - a[1], d = ux * vy - uy * vx;
    const f = (k) => { const e = tb[k] - ta[k], g = tc[k] - ta[k], dx = (e * vy - g * uy) / d, dy = (g * ux - e * vx) / d; return [ta[k] - dx * a[0] - dy * a[1], dx, dy]; };
    return [...f(0), ...f(1)];
  };
  const draw = () => {
    if (!target || !program.values || (!("input_texture" in program.values) && !("video_frame" in program.values))) return;
    const from = bound[program.values.input_texture ?? program.values.video_frame];
    if (!from?.data) return;
    if ("input_texture" in program.values) { target.cut = { from, map: mapping(target), alpha: program.values.alpha, beta: program.values.beta, zero: program.source.includes("#define CUSTOM_ZERO_BORDER_MODE") }; return; }
    // The same size, turned round: whole pixels.
    const [x0, xx, xy, y0, yx, yy] = mapping(target), { w, h } = target, out = (target.data ??= new Uint32Array(w * h)), W = from.w, H = from.h;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i + 0.5, b = j + 0.5, x = Math.min(W - 1, Math.max(0, ((x0 + xx * a + xy * b) * W) | 0)), y = Math.min(H - 1, Math.max(0, ((y0 + yx * a + yy * b) * H) | 0)); out[k++] = from.data[y * W + x]; }
  };
  /** One hand, cut out and straightened, with its colours from 0 to 1. */
  const read = (w, h, out, at) => {
    const { from, map: [x0, xx, xy, y0, yx, yy], alpha, beta, zero } = target.cut, D = new Uint8Array(from.data.buffer), W = from.w, H = from.h, k = alpha / 255;
    for (let j = 0, o = at; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
      const a = i + 0.5, b = j + 0.5, u = x0 + xx * a + xy * b, v = y0 + yx * a + yy * b;
      if (zero && (u < 0 || u > 1 || v < 0 || v > 1)) { out[o] = out[o + 1] = out[o + 2] = out[o + 3] = beta; continue; }
      const x = Math.min(W - 1, Math.max(0, u * W - 0.5)), y = Math.min(H - 1, Math.max(0, v * H - 0.5)), xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
      const p = (yi * W + xi) * 4, q = xi < W - 1 ? 4 : 0, r = yi < H - 1 ? W * 4 : 0, wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy;
      out[o] = (D[p] * wa + D[p + q] * wb + D[p + r] * wc + D[p + q + r] * wd) * k + beta;
      out[o + 1] = (D[p + 1] * wa + D[p + q + 1] * wb + D[p + r + 1] * wc + D[p + q + r + 1] * wd) * k + beta;
      out[o + 2] = (D[p + 2] * wa + D[p + q + 2] * wb + D[p + r + 2] * wc + D[p + q + r + 2] * wd) * k + beta;
      out[o + 3] = alpha + beta;
    }
  };
  const does = {
    ...GL, canvas, drawingBufferWidth: 1, drawingBufferHeight: 1,
    getContextAttributes: () => ({ alpha: false, antialias: false, depth: false, stencil: false }), getSupportedExtensions: () => ["EXT_color_buffer_float", "OES_texture_float_linear"], getExtension: (n) => (does.getSupportedExtensions().includes(n) ? {} : null),
    getParameter: (n) => REPLY[n] ?? null, getError: () => 0, isContextLost: () => false, checkFramebufferStatus: () => 36053,
    fenceSync: () => ({}), clientWaitSync: () => 37146, getSyncParameter: () => 37145,
    createTexture: () => ({}), createFramebuffer: () => ({}), createBuffer: () => ({}), createVertexArray: () => ({}), createRenderbuffer: () => ({}),
    createShader: () => ({}), shaderSource: (s, text) => { s.text = text; }, getShaderParameter: () => true, getShaderInfoLog: () => "", getProgramInfoLog: () => "",
    createProgram: () => ({ source: "", values: {} }), attachShader: (p, s) => { p.source += s.text; },
    getProgramParameter: (p, n) => (n === 35718 ? does.uniforms(p).length : true), uniforms: (p) => (p.names ??= [...p.source.matchAll(/\buniform\s+(?:(?:low|medium|high)p\s+)?\w+\s+(\w+)\s*;/g)].map((m) => ({ name: m[1], size: 1, type: 5126 }))),
    getActiveUniform: (p, i) => does.uniforms(p)[i], getUniformLocation: (p, name) => ({ p, name }), getAttribLocation: (_, n) => (n === "aTex" ? 1 : 0),
    useProgram: (p) => { program = p; }, uniform1i: (l, v) => { if (l) l.p.values[l.name] = v; }, uniform1f: (l, v) => { if (l) l.p.values[l.name] = v; },
    uniform4fv: (l, d, o = 0) => { if (l) l.p.values[l.name] = Array.from(d.subarray(o, o + 4)); }, uniformMatrix4fv: (l, _, d, o = 0) => { if (l) l.p.values[l.name] = Array.from(d.subarray(o, o + 16)); },
    activeTexture: (n) => { unit = n - 33984; }, bindTexture: (_, t) => { bound[unit] = t; },
    texImage2D: (...a) => { const t = now(); if (!t) return; if (a.length > 6) Object.assign(t, { w: a[3], h: a[4], data: null, cut: null }); else Object.assign(t, { w: a[5].width, h: a[5].height, data: a[5].data }); },
    texStorage2D: (_, __, ___, w, h) => { Object.assign(now() ?? {}, { w, h, data: null, cut: null }); },
    bindFramebuffer: (_, f) => { does.frame = f; target = f?.texture ?? null; }, framebufferTexture2D: (_, __, ___, t) => { if (does.frame) does.frame.texture = t; target = t; },
    bindBuffer: (_, b) => { buffer = b; }, bufferData: (_, d, __, o = 0, n = 0) => { if (buffer && d?.buffer) { const at = d.byteOffset + o * d.BYTES_PER_ELEMENT, size = n ? n * d.BYTES_PER_ELEMENT : d.byteLength; buffer.data = new Float32Array(d.buffer.slice(at, at + size)); } },
    vertexAttribPointer: (i) => { attribs[i] = buffer; }, viewport: (...v) => { view = v; }, drawArrays: draw,
    readPixels: (_, __, w, h, ___, ____, out, o = 0) => { if (target?.cut) read(w, h, out, o); },
  };
  void view;
  // The rest of WebGL it may call and gets nothing from. What it only looks up has to stay unknown.
  for (const n of "texParameteri texParameterf texSubImage2D pixelStorei enableVertexAttribArray disableVertexAttribArray bindVertexArray deleteVertexArray bindAttribLocation compileShader linkProgram detachShader deleteShader deleteProgram deleteTexture deleteFramebuffer deleteBuffer deleteSync deleteRenderbuffer bindRenderbuffer renderbufferStorage framebufferRenderbuffer flush finish enable disable clear clearColor colorMask depthMask blendFunc blendFuncSeparate blendEquation scissor drawBuffers readBuffer uniform1fv uniform1iv uniform2f uniform2fv uniform2i uniform3f uniform3fv uniform4f uniform4i uniformMatrix2fv uniformMatrix3fv generateMipmap waitSync invalidateFramebuffer copyTexSubImage2D blitFramebuffer drawElements".split(" ")) does[n] ??= nothing;
  return new Proxy(does, { get: (d, k) => (k in d ? d[k] : typeof k === "string" && /^[A-Z][A-Z0-9_]+$/.test(k) ? (self.WebGL2RenderingContext?.[k] ?? 0) : undefined) });
}

const sheet = () => { const c = { width: 1, height: 1, style: {}, addEventListener: nothing, removeEventListener: nothing }, g = softly(c); c.getContext = () => g; return c; };

/* It expects a page round it: this is as much of one as it looks at. */
self.window = self;
self.WebGLRenderingContext ??= class {};
self.createImageBitmap = async () => null;
self.document = {
  addEventListener: nothing, removeEventListener: nothing, exitPointerLock: nothing,
  createElement: (what) => (what === "canvas" ? sheet() : { on: {}, setAttribute(k, v) { this[k] = v; }, addEventListener(n, f) { this.on[n] = f; } }),
  body: { appendChild(s) { try { importScripts(s.src); s.on.load?.(); } catch (e) { console.error(e); s.on.error?.(); } } },
};
importScripts("hands.js");
const model = new self.Hands({ locateFile: (f) => `/hands/${f}` });
onmessage = async ({ data }) => {
  try {
    if (data.options) { model.setOptions({ ...data.options, useCpuInference: true }); model.onResults((r) => postMessage({ flat: r.multiHandLandmarks ?? [], solid: r.multiHandWorldLandmarks ?? [] })); await model.initialize(); postMessage({ ready: true }); }
    else { await model.send({ image: { width: data.w, height: data.h, data: new Uint32Array(data.pixels) } }); postMessage({ next: true }); }
  } catch (e) { postMessage({ error: String(e) }); }
};
