// Turns a kept minute into a video file, on this device. The network is weakened step by step while it plays:
// weak, breathing only, heartbeat only, then gone. What the person does comes only from the recording.
import { light } from '../src/pace.js';
import { Speaker } from '../src/voice.js';
import { ago, halves } from '../src/words.js';

export const STEPS = [[30, 6500], [2, 5000], [.6, 9200], [0, 18_000]];         // kbit/s, and for how long. Heartbeats travel in bundles 4 seconds apart, so that step is the longest. The last one is a limit:
const GONE = 4500;       // it ends this long after the last heartbeat has truly run out, however long that took
const KINDS = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
export const kind = () => globalThis.MediaRecorder && HTMLCanvasElement.prototype.captureStream && KINDS.find((k) => MediaRecorder.isTypeSupported(k));

// The part of the minute that shows most: a face at first, then steady breathing, then heartbeats.
export function bestStart(events, length, scale = 1) {
  const need = STEPS.slice(0, 3).reduce((s, [, ms]) => s + ms, 0) * scale; let best = 0, top = -1;
  for (let t = 0; t <= Math.max(0, length - need); t += 500) {
    const a = t + STEPS[0][1] * scale, b = a + STEPS[1][1] * scale, c = b + STEPS[2][1] * scale; let faces = 0, breaths = 0, beats = 0;
    for (const e of events) if (e.t >= t && e.t < c) { if (e.kind === 'face' && e.t < a) faces++; else if (e.kind === 'breath' && e.steady && e.t >= a && e.t < b) breaths++; else if (e.kind === 'beat' && e.t >= a) beats++; }
    const score = Math.min(1, faces / (STEPS[0][1] * scale / 90)) * 3 + Math.min(1, breaths / (STEPS[1][1] * scale / 160)) * 2 + Math.min(1, beats / (STEPS[2][1] * scale / 1100)) * 2; if (score > top + .02) { top = score; best = t; }
  }
  return best;
}

// feed(at): the minute, sent over a network, from that moment on. view: a canvas to draw on, so you see it being made.
export async function makeVideo({ recording, feed, view, label, decoder, onLeft, signal }) {
  const wide = innerWidth > innerHeight, type = kind(); if (!type) throw new Error('This browser can\'t make videos. Open this page in Chrome or Edge.');
  await Promise.all([document.fonts.load('80px Display'), document.fonts.load('600 30px Text')]);
  const scale = Math.min(1, (recording.length - 500) / STEPS.slice(0, 3).reduce((s, [, ms]) => s + ms, 0)), plan = STEPS.map(([k, ms], i) => [k, i < 3 ? ms * scale : ms]); let all = plan.reduce((s, [, ms]) => s + ms, 0), start = bestStart(recording.events, recording.length, scale);
  const from = Math.max(0, start - 3600), it = feed(from), { figure } = it; let clock = from; figure.calm = false; while (clock < start) { it.step(clock += 1000 / 60, plan[0][0]); figure.update(it.phone.look(clock), 1000 / 60); } it.phone.takeVoice(clock);
  let W = wide ? 1920 : 1080, H = wide ? 1080 : 1920; const layer = document.createElement('canvas'), x = view.getContext('2d', { alpha: false }), y = layer.getContext('2d', { willReadFrequently: true });
  figure.bay = null; figure.floor = wide ? [.86, 1.01] : [.6, .7]; figure.seat = (w, h) => (wide ? { S: h * .43, ox: w * .5, oy: h * .41 } : { S: Math.min(h * .27, w * .5), ox: w * .5, oy: h * .37, hy: h * .43 });
  const fit = () => { view.width = layer.width = W; view.height = layer.height = H; figure.drawn = ''; };
  const text = (t, px, X, Y, { font = 'Display', right = false, colour = '#fff', max = W * .9 } = {}) => { x.font = `${font === 'Text' ? '600 ' : ''}${px}px ${font}, sans-serif`; x.letterSpacing = font === 'Text' ? '0px' : `${-.025 * px}px`; const w = x.measureText(t).width; if (w > max) { px *= max / w; x.font = `${font === 'Text' ? '600 ' : ''}${px}px ${font}, sans-serif`; } x.textAlign = right ? 'right' : 'left'; x.fillStyle = colour; x.fillText(t, X, Y); };
  function paint() {
    const seen = it.phone.look(clock), u = Math.min(W, H) / 1080, who = recording.name, gone = ['silent', 'away', 'waiting'].includes(seen.level), side = 60 * u;
    x.fillStyle = figure.scene().sky; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
    const big = gone ? halves(ago(seen.heardAgo ?? 0)) : ['Still', 'Here'];
    if (big) {
      const [a, b] = big;
      if (wide) { const small = gone && figure.fade.big > .4; text(a, (gone ? 380 : 290) * u, side, H * .41 + (gone ? 130 : 100) * u, { max: W * .27 }); if (gone) b.split(' ').forEach((w, i) => text(w, (small ? 105 : 128) * u, W - side, H * .41 + (i * 120 - 10) * u, { right: true, max: W * .27 })); else text(b, 290 * u, W - side, H * .41 + 100 * u, { right: true, max: W * .27 }); }
      else { text(a, (gone ? 340 : 300) * u, side, 420 * u, { max: W * .62 }); text(b, (gone ? 170 : 330) * u, gone ? side : W - side, H * .8, { right: !gone, max: W * .84 }); }
    }
    figure.draw(y, W, H); x.drawImage(layer, 0, 0);
    text(label, 30 * u, W - side, 76 * u, { font: 'Text', right: true, colour: '#c3cdfb' }); if (gone) text(`Last heard from ${who}`, 40 * u, side, wide ? H * .41 - 270 * u : 160 * u, { font: 'Text' });
    const say = gone ? ['No network', 'Nothing is getting through.'] : { face: ['Weak network', `These dots move because ${who} moves.`], breath: ['Weaker', `That's ${who} breathing.`], pulse: ['Almost nothing', seen.held ? 'Waiting for the next heartbeat.' : `That's ${who}'s heartbeat.`] }[seen.level];
    x.font = `600 ${46 * u}px Text, sans-serif`; x.letterSpacing = '0px'; const words = say[1].split(' '), lines = [words.shift(), '']; for (const w of words) { if (!lines[1] && (!wide || x.measureText(`${lines[0]} ${w}`).width < W * .27)) lines[0] += ` ${w}`; else lines[1] += `${lines[1] && ' '}${w}`; }       // on a wide video it stays clear of the shoulders
    text(say[0], 36 * u, side, H - (lines[1] ? 172 : 118) * u, { font: 'Text', colour: '#c3cdfb' }); text(lines[0], 46 * u, side, H - (lines[1] ? 114 : 60) * u, { font: 'Text' }); if (lines[1]) text(lines[1], 46 * u, side, H - 60 * u, { font: 'Text' });
  }
  fit(); paint(); let t0 = performance.now(); for (let i = 0; i < 3; i++) { figure.drawn = ''; paint(); } if (light || (performance.now() - t0) / 3 > 34) { W = W * 2 / 3; H = H * 2 / 3; fit(); paint(); }      // a slower device makes a smaller video, so it stays smooth

  const stream = view.captureStream(30); let speaker = null;
  if (recording.voice && decoder) { const ctx = new AudioContext({ sampleRate: 48000 }), out = ctx.createMediaStreamDestination(); await ctx.resume(); speaker = new Speaker(ctx, out); await speaker.load(decoder); stream.addTrack(out.stream.getAudioTracks()[0]); }
  const pieces = [], recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6, audioBitsPerSecond: 96e3 }); recorder.ondataavailable = ({ data }) => { if (data.size) pieces.push(data); };
  const done = new Promise((ok, no) => { recorder.onstop = ok; recorder.onerror = ({ error }) => no(error ?? new Error('The video stopped.')); });
  try {
    recorder.start(1000);
    await new Promise((ok, no) => {
      let was = null, spent = 0, ending = false; const next = (t) => {
        if (signal.aborted) return no(new DOMException('stopped', 'AbortError')); if (document.hidden) return no(new Error('Keep this page open while the video is made. Try again.'));
        const ms = Math.min(120, t - (was ?? t)); was = t; spent += ms; if (spent >= all) return ok();
        let k = 0, sum = plan[0][1]; while (k < plan.length - 1 && spent >= sum) sum += plan[++k][1];
        clock += ms; it.step(clock, plan[k][0]); figure.update(it.phone.look(clock), ms); for (const h of it.phone.takeVoice(clock)) speaker?.play(h); if (!ending && k === 3 && ['silent', 'away', 'waiting'].includes(it.phone.look(clock).level)) { ending = true; all = Math.min(all, spent + GONE); } paint(); onLeft(Math.ceil((ending ? all - spent : Math.max(GONE, all - 5000 - spent)) / 1000)); requestAnimationFrame(next);
      }; requestAnimationFrame(next);
    });
  } finally { if (recorder.state !== 'inactive') recorder.stop(); await done.catch(() => {}); stream.getTracks().forEach((t) => t.stop()); speaker?.hush(); speaker?.ctx.close(); }
  return new File(pieces, `still-here-${recording.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'minute'}.${type.includes('mp4') ? 'mp4' : 'webm'}`, { type: type.split(';')[0] });
}
