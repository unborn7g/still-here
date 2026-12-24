// Finds the face in a camera picture, on this device, away from the screen's thread so nothing stutters.
// Once per call it also cuts one still picture out of its background.
import { FaceLandmarker, ImageSegmenter } from '@mediapipe/tasks-vision';
import { pick } from '../../src/points.js';
let finder = null, files = null, stamp = 0;
const find = (image, at) => { stamp = Math.max(stamp + 1, Math.round(at ?? 0)); const face = finder.detectForVideo(image, stamp).faceLandmarks[0]; return face?.length >= 478 ? face : null; };

async function cut(m) {
  const { width: w, height: h } = m.cut, face = find(m.cut); if (!face) return { cut: null };
  const again = URL.createObjectURL(await (await fetch(files.wasmLoaderPath)).blob());        // the loader works once, so the cutter gets a fresh copy
  const cutter = await ImageSegmenter.createFromOptions({ ...files, wasmLoaderPath: again }, { baseOptions: { modelAssetBuffer: m.cutter, delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
  const r = cutter.segment(m.cut), k = r.confidenceMasks.at(-1), mask = k.getAsFloat32Array().slice(), size = [k.width, k.height]; r.close(); cutter.close(); URL.revokeObjectURL(again);
  return { cut: { mesh: Float32Array.from(face.slice(0, 478).flatMap((p) => [(p.x * w) / h, p.y])), mask, mw: size[0], mh: size[1] } };
}
onmessage = async ({ data: m }) => {
  if (m.start) {
    try {
      files = { wasmLoaderPath: m.loader, wasmBinaryPath: m.wasm };
      finder = await FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: m.model, delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1 });
      postMessage({ ready: true });
    } catch (err) { postMessage({ failed: String(err?.message ?? err) }); }
    return;
  }
  if (m.cut) { let out; try { out = await cut(m); } catch (err) { out = { cut: null, why: String(err?.message ?? err) }; } finally { m.cut.close(); } return postMessage(out); }
  const { width: w, height: h } = m.image; let points = null;
  try { const face = find(m.image, m.stamp); if (face) points = pick(face.map((p) => ({ x: p.x * w, y: p.y * h })), h); }
  catch (err) { postMessage({ failed: String(err?.message ?? err) }); return; } finally { m.image.close(); }
  postMessage({ at: m.at, points }, points ? [points.buffer] : []);
};
