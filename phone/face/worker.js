// Finds the face in the phone's own camera picture, on the phone, away from the screen's thread so nothing stutters.
import { FaceLandmarker } from '@mediapipe/tasks-vision';
import { pick } from '../../src/points.js';
let finder = null;
onmessage = async ({ data: m }) => {
  if (m.start) {
    try {
      finder = await FaceLandmarker.createFromOptions({ wasmLoaderPath: m.loader, wasmBinaryPath: m.wasm }, { baseOptions: { modelAssetBuffer: m.model, delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1 });
      postMessage({ ready: true });
    } catch (err) { postMessage({ failed: String(err?.message ?? err) }); }
    return;
  }
  const { width: w, height: h } = m.image; let points = null;
  try { const face = finder.detectForVideo(m.image, m.stamp).faceLandmarks[0]; if (face?.length >= 478) points = pick(face.map((p) => ({ x: p.x * w, y: p.y * h })), h); }
  catch (err) { postMessage({ failed: String(err?.message ?? err) }); return; } finally { m.image.close(); }
  postMessage({ at: m.at, points }, points ? [points.buffer] : []);
};
