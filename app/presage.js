// The camera. Presage reads it natively at 640x480, 30 fps, and hands us its readings, and the picture for the video.
import { decodeMetrics } from '@smartspectra/node-sdk/messages';
import { SmartSpectraSDK, CameraSelection, ProcessingStatus, ValidationCode, SmartSpectraErrorCode, SmartSpectraLogLevel, breathingMetrics, cardioMetrics, faceMetrics } from '@smartspectra/node-sdk';
import { pick } from '../src/points.js';
import { Readings } from '../src/readings.js';

const nameOf = (table, v) => (Object.entries(table).find(([, x]) => x === v) || [`kCode${v}`])[0].slice(1);
const ms = (m) => Number(m.timestamp?.toNumber ? m.timestamp.toNumber() : m.timestamp ?? 0) / 1000;

const HELP = {
  AuthenticationFailed: 'Presage didn\'t accept the key. Check it in Setup.',
  CreditExhausted: 'Your Presage credits have run out.',
  NetworkError: 'Lost the internet on this laptop. Presage needs it all through the call.',
  SustainedLowFrameRate: 'The camera got too slow. Add light, close other apps, then start again.',
  InputUnavailable: 'Can\'t open the camera. Close other apps that use it, then start again.',
};

// on: { event(e), status(name), hint(text), error(text) }
export function startCamera({ apiKey, t0, on }) {
  const readings = new Readings(on.event);
  const sdk = new SmartSpectraSDK({ apiKey, requestedMetrics: [...breathingMetrics, ...cardioMetrics, ...faceMetrics], enableTelemetry: false, logLevel: SmartSpectraLogLevel?.kError });
  const safe = (x) => String(x).replaceAll(apiKey, '[key]');
  let over = false;
  sdk.on('processingStatus', (s) => { if (!over) on.status(nameOf(ProcessingStatus, s)); });
  sdk.on('validationStatus', (code, _ts, text) => { if (over) return; const name = nameOf(ValidationCode, code); readings.hint(Date.now() - t0, name); on.hint(name === 'Ok' ? '' : text || name, name); });
  sdk.on('error', (code, message) => { if (over) return; const name = nameOf(SmartSpectraErrorCode, code); on.error(HELP[name] ?? 'Presage stopped.', safe(`${name} (${code}): ${message}`)); });
  if (on.picture) sdk.on('videoOutput', (buf, w, h, stride, format) => { if (!over) on.picture(buf, w, h, stride, format); });
  sdk.on('metrics', (buf) => {
    if (over) return;
    let m; try { m = decodeMetrics(buf); } catch { return; }
    for (const x of m.face?.talking ?? []) readings.talking = !!x.detected;
    for (const x of m.cardio?.pulseRate ?? []) readings.pulse(ms(x) - t0, x.value, !!x.stable);
    for (const x of m.face?.landmarks ?? []) if (x.value?.length >= 474) readings.face(ms(x) - t0, pick(x.value, 480));
    for (const x of m.breathing?.upperTrace ?? []) readings.chest(ms(x) - t0, x.value);
    for (const x of m.cardio?.arterialPressureTrace ?? []) readings.wave(ms(x) - t0, x.value);
  });
  const watch = setInterval(() => readings.say(Date.now() - t0), 500);
  sdk.useCamera(CameraSelection.default, { width: 640, height: 480, fps: 30 });
  sdk.start();
  return { readings, async stop() { if (over) return; over = true; clearInterval(watch); try { await sdk.stopAsync(); await sdk.destroy(); } catch { /* already stopped */ } } };
}
