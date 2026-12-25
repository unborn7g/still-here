// A preview of a call for looking at, with nobody on the other end. The page, the buttons, the network rules, the drawing and
// the video are the real ones. Only three things are pretend: the socket, the caller, and (unless you use your own) the cameras.
import { events, faceAt } from '../../madeup/movement.js';
import { Figure } from '../../src/figure.js';
import { FILM, FILMED } from '../../src/film.js';
import { dress, glass } from '../../src/glass.js';
import { ACK, BUNDLE, Line, ackFor, readAck, unbundle } from '../../src/line.js';
import { VideoIn, VideoOut } from '../../src/video.js';
import { call } from '../../phone/call.js';
import { $, size } from '../../phone/screen.js';

const LOOP = 42_000;                 // before they leave the chair
const kit = globalThis.previewKit = parent.previewKit, real = kit.camera, NET = { video: Infinity, weak: 24, breath: 2.2, pulse: .4, nothing: 0 };
let net = 'video', socket = null, answered = false;

// A stand-in for a camera: the made-up person, painted whole, in a made-up room.
class StandIn {
  constructor(look, wide, room, shift) {
    this.shift = shift; this.fig = new Figure(look); this.c = document.createElement('canvas'); this.c.width = wide ? 640 : 480; this.c.height = wide ? 480 : 640; this.off = wide ? 0 : -.292; this.room = room;
    this.fig.seat = (w, h) => { const m = this.fig.home; return { S: m.h * h, ox: m.x * h, oy: m.y * h }; }; this.stream = this.c.captureStream(24); this.paint();
  }
  points(t) { const f = faceAt(LOOP / 2 - Math.abs((t + this.shift) % LOOP - LOOP / 2) + 600), p = f.points.slice(); for (let i = 0; i < p.length; i += 2) { p[i] = p[i] * (this.off ? .82 : 1) + (this.off ? .667 * .18 : 0) + this.off; p[i + 1] = p[i + 1] * (this.off ? .82 : 1) + (this.off ? .05 : .03); } return { ...f, points: p }; }
  paint() {
    const x = this.c.getContext('2d'), w = this.c.width, h = this.c.height, t = Date.now() % 1e7, [a, b, lamp] = this.room, g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.filter = 'blur(9px)'; x.fillStyle = lamp; x.fillRect(w * .06, h * .08, w * .2, h * .42); x.fillStyle = '#ffffff30'; x.fillRect(w * .155, h * .08, w * .012, h * .42); x.fillStyle = '#00000033'; x.fillRect(w * .7, h * .3, w * .3, h * .05); x.fillRect(w * .76, h * .12, w * .05, h * .18); x.fillRect(w * .83, h * .15, w * .09, h * .15); x.restore();
    { const f = this.points(t), F = this.fig; F.update({ level: 'face', face: f.points, breath: .5 + .5 * Math.sin(t / 700), beat: null, heartKnown: false }, 40); F.fade.features = F.fade.body = 1; F.home = middle(f.points); const H = F.place(w, h, F.home.h * h); x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.globalAlpha = 1; F.paint(x, H, w, h, 1); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); }
    x.fillStyle = '#ffffffb0'; x.font = '600 13px sans-serif'; x.textAlign = 'center'; x.fillText('Stand-in for a camera', w / 2, h - 12);
    setTimeout(() => this.paint(), 42);
  }
}
const middle = (p) => { const F = new Figure(); F.points = p; F.update({ level: 'face', face: p, breath: null, beat: null, heartKnown: false }, 1); return F.home; };

// The caller: what the laptop does, in a few lines.
class Caller {
  t0 = Date.now(); i = 0; lap = 0; list = events().filter((e) => e.kind !== 'face' && e.kind !== 'status'); eyes = Object.assign(document.createElement('video'), { muted: true, playsInline: true, autoplay: true });
  constructor() {
    this.cam = new StandIn({ hair: 'short', skin: 1, beard: true }, !real && innerWidth > innerHeight, ['#e9b891', '#6b4a55', '#fff0cf'], 5000);
    this.line = new Line((b) => this.send(b)); this.line.sender.heartHidden = false; this.line.now = 0; this.line.sender.take({ kind: 'status', t: 0, present: true });
    this.sight = new VideoIn(this.eyes, (m) => this.send({ ...m, type: 'rtc', way: 'up' }), (b) => this.send(b)); this.eyes.style.cssText = 'position:fixed;width:2px;height:2px;opacity:.01;left:0;top:0;pointer-events:none'; document.body.append(this.eyes);
    setInterval(() => this.tick(), 30);
  }
  get now() { return Date.now() - this.t0; }
  send(d) { if (net !== 'nothing' && socket?.readyState === 1) { const s = socket, data = d instanceof Uint8Array ? d.slice().buffer : JSON.stringify(d); setTimeout(() => s.onmessage?.({ data }), 25); } }
  hello() { this.send({ type: 'hello', name: real ? 'Twin' : 'Adé', look: { hair: 'short', skin: 1, beard: true }, session: 'preview', madeUp: false }); }
  hear(d) {
    if (d === 'ping') return void setTimeout(() => socket?.onmessage?.({ data: 'pong' }), 20); if (net === 'nothing') return;
    if (typeof d !== 'string') { const b = new Uint8Array(d.buffer ?? d); if (b[0] === ACK) { this.line.now = this.now; this.line.ack(...readAck(b)); } else if (b[0] === FILM) this.sight.take(b); else if (b[0] === FILMED) this.video?.got(b); else if (b[0] === BUNDLE) { this.owed = unbundle(b).seq; this.owedAt = Date.now(); } return; }
    const m = JSON.parse(d);
    if (m.type === 'answer') { answered = true; this.line.now = this.now; this.line.join(); this.photoSent = false; this.show(); }
    else if (m.type === 'rtc') (m.way === 'up' ? this.sight.hear(m) : this.video?.hear(m))?.catch?.(() => {});
    else if (m.type === 'hung') { answered = false; this.line.leave(); this.video?.close(); this.sight.close(); }
  }
  show() {
    const me = globalThis.stillHere?.myself, track = real && me?.eye ? me.eye.clone() : this.cam.stream.getVideoTracks()[0], source = () => (real && me?.eye ? $('preview') : this.cam.c);
    if (real && !me?.eye) return void setTimeout(() => answered && this.show(), 300);
    this.video?.end(); this.video = new VideoOut(track, (m) => { if ('picture' in m) this.line.sharing = m.picture; this.send({ ...m, type: 'rtc' }); }, source, (b) => this.send(b)); this.video.begin().catch(() => {});
    if (real && !me.tapped) { me.tapped = true; const was = me.tracker.onFace; me.tracker.onFace = (at, p) => { was(at, p); if (p) this.line.take({ kind: 'face', t: at - this.t0, points: p, talking: false }); this.line.sender.own = true; this.line.sender.rate = me.tracker.rate; }; }
  }
  tick() {
    const t = this.now; this.line.cap = NET[net] || .01; if (this.video) { this.video.cap = NET[net] || 0; this.video.line = this.line.level; this.video.apply(); }
    if (!real && t - (this.faceAt ?? 0) > 60) { this.faceAt = t; const f = this.cam.points(Date.now() % 1e7); this.line.take({ kind: 'face', t, ...f }); }
    while (this.i < this.list.length && this.list[this.i].t <= t - this.lap) { const e = this.list[this.i++]; this.line.take({ ...e, t: e.t + this.lap, steady: true }); } if (this.i >= this.list.length) { this.i = 0; this.lap = t; }
    this.line.tick(t); if (this.owed !== undefined && t - (this.ackAt ?? 0) > 240) { this.send(ackFor(this.owed, Date.now() - this.owedAt)); this.owed = undefined; this.ackAt = t; }
    this.sight.look();
    const h = globalThis.stillHere, me = h?.myself; if (me) { me.line.cap = NET[net] || .01; if (me.video) me.video.cap = NET[net] || 0; if (real && answered && !this.photoSent && me.snap.bytes) { this.photoSent = true; this.send(me.snap.bytes); }
      if (me.mic === 'none' && !real) { me.microphone = { muted: false, stop() {} }; me.mic = 'on'; me.changed(); }
      if (!real) me.snap.offer = () => {};
      if (!real && me.camera === 'on') { if (me.tracker.state !== 'ready') { me.tracker.load = () => {}; me.tracker.state = 'ready'; me.tracker.next = () => {}; } if (t - (this.meAt ?? 0) > 66) { this.meAt = t; const f = own.points(Date.now() % 1e7); me.tracker.rate = 15; me.tracker.onFace(Date.now(), f.points); } } }
  }
}

globalThis.WebSocket = class { readyState = 0; bufferedAmount = 0; constructor() { socket = this; setTimeout(() => { this.readyState = 1; this.onopen?.(); caller.hello(); }, 60); } send(d) { caller.hear(d); } close() { this.readyState = 3; } };
let own = null;
if (!real) {
  own = new StandIn({ hair: 'locs', skin: 2 }, false, ['#2f4b5c', '#1c2a3a', '#bfe3ff'], 31000);
  const fake = { getUserMedia: async (what) => { const s = new MediaStream(); if (what.video) s.addTrack(own.c.captureStream(24).getVideoTracks()[0]); if (what.audio) { const a = new AudioContext(); s.addTrack(a.createMediaStreamDestination().stream.getAudioTracks()[0]); } return s; } };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: fake }); if (!globalThis.isSecureContext) Object.defineProperty(globalThis, 'isSecureContext', { value: true });
} else { Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: (what) => kit.ask(what) } }); if (!globalThis.isSecureContext) Object.defineProperty(globalThis, 'isSecureContext', { value: true }); }
const get = globalThis.fetch.bind(globalThis); globalThis.fetch = async (u, o) => { const f = /\/face\/([\w.]+)$/.exec(String(u))?.[1]; if (!f) return get(u, o); const b = await kit.file(f); return b ? new Response(b) : new Response('', { status: 404 }); };
const W = globalThis.Worker; let script = null; Promise.all([kit.file('loader.js'), kit.file('worker.js')]).then(([a, b]) => { if (b) script = URL.createObjectURL(new Blob(['self.importScripts=()=>{};addEventListener("message",(e)=>{if(e.data.start)e.data.wasm=URL.createObjectURL(new Blob([e.data.wasm],{type:"application/wasm"}))});', a, '\n;self.ModuleFactory=ModuleFactory;', b], { type: 'text/javascript' })); }); globalThis.Worker = class extends W { constructor(u, o) { const mine = String(u).endsWith('/face/worker.js'); super(mine ? script : u, mine ? {} : o); if (mine) this.postMessage = (m, t) => { if (m.start) kit.file('face.wasm').then((wasm) => super.postMessage({ ...m, wasm }, [wasm])); else super.postMessage(m, t); }; } };

const caller = new Caller();
dress(); $('answer').dataset.rim = 34; glass($('answer'), $('again')); size(); call('preview');
if (!real) { document.querySelector('[data-hair=locs]').click(); $('looks').hidden = true; }      // a painted face isn't a fair test of the cutout, so the stand-ins stay drawings
globalThis.preview = { go(to) { net = to === 'ring' ? 'video' : to; if (to !== 'ring' && !answered && !$('answer').hidden && !$('ring').hidden) $('answer').click(); }, get net() { return net; }, get answered() { return answered; }, caller };
kit.ready?.(globalThis.preview);
