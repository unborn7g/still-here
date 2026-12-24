// The drawing made from the person's own picture: a print of dots. Big dots are light, small dots are shade.
// Same rule as everywhere: the same readings always give the same picture. Nothing in here has a clock.
import { unpackPhoto } from './photo.js';
import { LIPS, Puppet } from './puppet.js';

export const INKS = { sky: '#e2401b', shirt: '#a92c0d', light: '#fff3e6', text: '#fff3e6', gone: '#5b1c0e' };
// How finely and how often it's drawn. A device that can't keep up steps down, so the voice and the readings never suffer for the picture.
const PACE = [{ sharp: 2, every: 28 }, { sharp: 1.5, every: 40 }, { sharp: 1, every: 60 }, { sharp: .75, every: 90 }, { sharp: .5, every: 125 }];
const SIZE = 640, UP = new Set([191, 80, 81, 82, 13, 312, 311, 310, 415]);
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

async function open(photo) {        // the picture with see-through parts, whichever way it was sent
  const img = await createImageBitmap(new Blob([photo.image], { type: photo.type === 1 ? 'image/webp' : 'image/jpeg' })), { w, h } = photo, c = make(w, h), x = c.getContext('2d', { willReadFrequently: true });
  if (photo.type === 1) x.drawImage(img, 0, 0, w, h);
  else {
    x.drawImage(img, 0, 0, w, h, 0, 0, w, h); const m = make(w, h).getContext('2d'); m.drawImage(img, 0, h, w, h, 0, 0, w, h);
    const a = x.getImageData(0, 0, w, h), b = m.getImageData(0, 0, w, h).data; for (let i = 0; i < b.length; i += 4) a.data[i + 3] = b[i] < 12 ? 0 : b[i]; x.putImageData(a, 0, 0);
  }
  img.close(); return c;
}

// Works in greys, using the whole range of this person's own skin, and brings out the eyes, brows and mouth.
const spread = (s, W, H, r) => {
  let a = s;
  for (let k = 0; k < 2; k++) for (const [n, m, p, q] of [[H, W, 1, W], [W, H, W, 1]]) {
    const o = new Float32Array(a.length);
    for (let j = 0; j < n; j++) { let v = 0; const at = (i) => a[j * q + Math.max(0, Math.min(m - 1, i)) * p]; for (let i = -r; i <= r; i++) v += at(i); for (let i = 0; i < m; i++) { o[j * q + i * p] = v / (2 * r + 1); v += at(i + r + 1) - at(i - r); } }
    a = o;
  }
  return a;
};
function prepare(c, mesh) {
  const { width: W, height: H } = c, x = c.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, W, H), d = I.data, L = new Float32Array(W * H), A = new Float32Array(W * H), tones = [];
  for (let i = 0; i < W * H; i++) { A[i] = d[i * 4 + 3] / 255; L[i] = ((d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255) * A[i]; }
  const xs = [], ys = []; for (let i = 0; i < 468; i++) { xs.push(mesh[i * 2] * H); ys.push(mesh[i * 2 + 1] * H); }
  for (let j = Math.max(0, Math.min(...ys) | 0); j < Math.min(H, Math.max(...ys)); j += 2) for (let i = Math.max(0, Math.min(...xs) | 0); i < Math.min(W, Math.max(...xs)); i += 2) if (A[j * W + i] > .8) tones.push(L[j * W + i]);
  tones.sort((a, b) => a - b); const tone = tones.length ? [tones[(tones.length * .06) | 0], Math.max(tones[(tones.length * .975) | 0], tones[(tones.length * .06) | 0] + .08)] : [.1, .9];
  const tall = Math.max(...ys) - Math.min(...ys), r = Math.max(2, Math.round(tall * .055)), l = spread(L, W, H, r), a = spread(A, W, H, r);
  for (let i = 0; i < W * H; i++) { if (!A[i]) continue; const v = L[i] / A[i], n = Math.max(0, Math.min(1, v + (v - l[i] / Math.max(.05, a[i])) * 1.1)); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = n * 255; }
  x.putImageData(I, 0, 0);
  for (const [lid, i] of [[[33, 160, 158, 133, 153, 144], 468], [[362, 385, 387, 263, 373, 380], 473]]) {       // darker eyes, so they read as eyes
    const p = (j) => [mesh[j * 2] * H, mesh[j * 2 + 1] * H]; x.save(); x.beginPath(); lid.forEach((j) => x.lineTo(...p(j))); x.closePath(); x.clip();
    x.fillStyle = '#0008'; x.fillRect(0, 0, W, H); const [u, v] = p(i), size = [1, 2, 3, 4].reduce((s, n) => s + Math.hypot(p(i + n)[0] - u, p(i + n)[1] - v), 0) / 4; x.fillStyle = '#000'; x.beginPath(); x.arc(u, v, size * 1.2, 0, 7); x.fill(); x.restore();
  }
  const out = make(W, H), y = out.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'destination-in';        // shoulders that run off the side fade instead of ending in a straight cut
  const g = y.createLinearGradient(0, 0, W, 0); for (const [k, b] of [[0, 0], [.12, 1], [.88, 1], [1, 0]]) g.addColorStop(k, `rgba(0,0,0,${b})`); y.fillStyle = g; y.fillRect(0, 0, W, H);
  return { skin: out, tone };
}

const QUAD = 'out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}';
const WARP = ['in vec2 p;in vec2 q;in float r;out vec2 v;out float d;uniform float a;void main(){v=vec2(q.x/a,q.y);d=r;gl_Position=vec4(p.x/a*2.-1.,p.y*2.-1.,0,1);}',
  'in vec2 v;in float d;out vec4 o;uniform sampler2D t;uniform vec2 fill;void main(){o=fill.x>0.?vec4(vec3(fill.y*smoothstep(.10,.16,d)*(1.-smoothstep(.32,.40,d))),1):texture(t,v)*step(0.,v.x)*step(v.x,1.)*step(0.,v.y)*step(v.y,1.);}'];
// Two sizes of dot: fine ones for a face, and big ones for a body that only breathes.
const DOTS = `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec4 cam;uniform vec2 px,tone;uniform vec3 bg,fg;uniform float a,face,body,breath,gone,cell,fine;
vec2 pic(vec2 u){return vec2(cam.x+(u.x-.5)*cam.z*px.x/px.y,cam.y+(u.y-.5)*cam.z)/vec2(a,1.);}
float tn(vec2 p,float lod){vec2 q=pic(p);if(q.x<0.||q.x>1.||q.y<0.)return 0.;q.y=min(q.y,.985);vec4 c=textureLod(t,q,lod);if(c.a<.02)return 0.;float l=(dot(c.rgb/c.a,vec3(.3,.59,.11))-tone.x*.55)/(tone.y-tone.x*.55);l=clamp(l,0.,1.15);return c.a*(.05+.80*pow(l,1.05));}
float layer(vec2 P,float S,float lod,float gain,float grow){float an=.62;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 b=floor(R*(P-px*.5)/S-.5);float cov=0.;for(int i=0;i<=1;i++)for(int j=0;j<=1;j++){vec2 w=transpose(R)*((b+vec2(i,j)+.5)*S)+px*.5;float r=S*.71*sqrt(clamp(tn(w/px,lod)*gain,0.,1.))*grow;if(r<.35*fine)continue;cov=max(cov,1.-smoothstep(r-.52*fine,r+.52*fine,length(P-w)));}return cov;}
void main(){vec2 P=uv*px;float c=0.,k=${SIZE}./px.y*cam.z;if(face>0.)c=layer(P,cell,log2(max(1.,cell*k))-.6,1.,face);if(body>0.&&face<1.){float S=cell*4.6;c=max(c,layer(P,S,log2(max(1.,S*k))+.2,.78+.34*breath,body*(1.-face)));}o=vec4(mix(bg,fg,c*mix(1.,.38,gone)),1);}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, `#version 300 es\nprecision highp float;\n${s}`); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); return { p, at: new Proxy({}, { get: (all, n) => (n in all ? all[n] : (all[n] = gl.getUniformLocation(p, n))) }) };
}

export class Portrait {
  ok = true; at = -1e9; called = 0; gap = 16; cost = 0; step = 0; slow = 0;
  static async from(bytes) { const photo = unpackPhoto(bytes), c = await open(photo); return new Portrait(photo, prepare(c, photo.mesh)); }
  constructor(photo, { skin, tone }) {
    this.rest = photo.rest; this.skin = skin; this.tone = tone; this.puppet = new Puppet(photo.mesh, photo.rest, photo.w / photo.h); this.canvas = make(16, 16);
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); this.canvas.addEventListener('webglcontextrestored', () => { this.start(); this.ok = true; });
    this.start();
  }
  start() {
    const gl = this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL here');
    const u = this.puppet, a = u.aspect, tex = (data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); data(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    this.still = tex(() => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.skin); gl.generateMipmap(gl.TEXTURE_2D); });
    this.w = Math.round(SIZE * a); this.live = tex(() => gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(this.w, SIZE))) + 1, gl.RGBA8, this.w, SIZE));
    this.warp = program(gl, ...WARP); this.dots = program(gl, QUAD, DOTS); this.vao = gl.createVertexArray(); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const at = (n, size, data, use) => { const b = gl.createBuffer(), l = gl.getAttribLocation(this.warp.p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); return b; };
    this.places = at('p', 2, u.pos, gl.DYNAMIC_DRAW); at('q', 2, new Float32Array(u.verts.flat()), gl.STATIC_DRAW);
    at('r', 1, new Float32Array(u.verts.map((_, i) => (LIPS.includes(i) ? (i === 78 || i === 308 ? .5 : UP.has(i) ? 0 : 1) : 0))), gl.STATIC_DRAW);
    const m = new Set(u.mouth), rest = u.tri.filter((t) => !m.has(t)); this.n = rest.length * 3; this.m = u.mouth.length * 3;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([...rest.flat(), ...u.mouth.flat()]), gl.STATIC_DRAW); gl.bindVertexArray(null);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.live, 0);
  }

  // Draws onto c. live: readings placed as they'd be in the picture, or null. face: { S, ox, oy }, how tall the face is on screen and where.
  draw(c, w, h, live, { S, ox, oy }, { features, body, gone, breath, sky, light }) {
    const { gl, puppet: u, canvas } = this, pace = PACE[this.step], d = Math.min(pace.sharp, c.getTransform().a || 1), W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); if (!this.ok) return false;
    const now = performance.now(), wait = now - this.called; this.called = now; if (wait < 400) this.gap += (wait - this.gap) * .1; const same = canvas.width === W && canvas.height === H; if (same && now - this.at < pace.every) { c.drawImage(canvas, 0, 0, w, h); return true; }      // 30 a second is plenty, and easier on a cheap phone
    this.at = now; if (!same) { canvas.width = W; canvas.height = H; }
    const P = u.move(live && u.carry(live), breath);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.w, SIZE); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.warp.p); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.places); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.still);
    const g = this.warp.at; gl.uniform1i(g.t, 0); gl.uniform1f(g.a, u.aspect); gl.uniform2f(g.fill, 0, 0); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0);
    if (u.gape > .012) gl.uniform2f(g.fill, 1, u.smile); gl.drawElements(gl.TRIANGLES, this.m, gl.UNSIGNED_SHORT, this.n * 2);
    gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, this.live); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const k = u.H / S, q = this.dots.at; gl.viewport(0, 0, W, H); gl.useProgram(this.dots.p); gl.bindVertexArray(this.quad);
    gl.uniform1i(q.t, 0); gl.uniform4f(q.cam, u.mid[0] + (w / 2 - ox) * k, u.mid[1] + (h / 2 - oy) * k, h * k, 0); gl.uniform2f(q.px, W, H); gl.uniform2f(q.tone, ...this.tone); gl.uniform1f(q.a, u.aspect);
    gl.uniform3f(q.bg, ...sky); gl.uniform3f(q.fg, ...light); for (const [n, v] of Object.entries({ face: features, body, gone, breath, cell: Math.max(2.5, Math.min(10, S * .0175)) * d, fine: d })) gl.uniform1f(q[n], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(canvas, 0, 0, w, h);
    this.cost += (performance.now() - now - this.cost) * .15; this.slow = this.gap > 30 || this.cost > 14 ? this.slow + 1 : 0;
    if (this.slow > 12 && this.step < PACE.length - 1) { this.step++; this.slow = 0; this.cost = 0; this.gap = 16; } return true;
  }
  // How far down the picture goes below the middle of the face, in face heights. The drawing always rises from the bottom edge.
  get below() { return (.985 - this.puppet.mid[1]) / this.puppet.H; }
  end() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.ok = false; }
}
