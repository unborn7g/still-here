// One-off: takes the drawing's points from MediaPipe's standard face model (Apache 2.0).
// Used only by the made-up movement. Run: node scripts/make-face-model.js canonical_face_model.obj
import fs from 'node:fs';
import { PICKED } from '../src/points.js';
const verts = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => l.startsWith('v ')).map((l) => l.split(' ').slice(1).map(Number));
const eye = (ids) => ids.reduce((s, i) => s.map((v, k) => v + verts[i][k] / ids.length), [0, 0, 0]);
verts[468] = eye([33, 133, 159, 145]); verts[473] = eye([263, 362, 386, 374]);
const rows = PICKED.map((i) => '  [' + verts[i].map((n) => +n.toFixed(3)).join(', ') + '],').join('\n');
fs.writeFileSync(new URL('../madeup/face-model.js', import.meta.url),
  `// An average face in centimetres: x right, y up, z towards the camera.\n// From MediaPipe's canonical face model, Copyright The MediaPipe Authors, Apache License 2.0.\n// Changed: only the 76 points in src/points.js are kept, and two eye centres are added.\nexport const MODEL = [\n${rows}\n];\n`);
