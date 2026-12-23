// A voice encoder for phones whose browser doesn't have one. Loaded only there.
import { Application, Signal, createEncoder } from 'libopus-wasm';
import { VOICE_STEP } from './codec.js';
export async function spare() {
  const e = await createEncoder({ sampleRate: 48000, channels: 1, frameSize: 48 * VOICE_STEP, application: Application.Voip, signal: Signal.Voice, bitrate: 8000, complexity: 8, vbr: true, dtx: true });
  return (samples) => e.encodeFloat(samples).slice();
}
