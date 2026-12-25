// Presage reports 478 face points in pixels. The drawing needs only these 76.
// The numbers are positions in Presage's list.
export const PARTS = {
  outline:  [10, 297, 284, 389, 454, 361, 397, 379, 400, 152, 176, 150, 172, 132, 234, 162, 54, 67],
  lipsOut:  [61, 40, 37, 0, 267, 270, 291, 321, 314, 17, 84, 91],
  lipsIn:   [78, 80, 82, 13, 312, 310, 308, 318, 317, 14, 87, 88],
  eyeA:     [33, 161, 159, 157, 133, 154, 145, 163],
  eyeB:     [263, 388, 386, 384, 362, 381, 374, 390],
  browA:    [70, 63, 105, 66, 107],
  browB:    [300, 293, 334, 296, 336],
  nose:     [6, 195, 4, 2, 129, 358],
  iris:     [468, 473],
};

export const RANGE = {};
export const PICKED = [];
for (const [name, list] of Object.entries(PARTS)) {
  RANGE[name] = [PICKED.length, PICKED.length + list.length];
  PICKED.push(...list);
}
export const COUNT = PICKED.length;

// How far the head leans to one side, from the sides of the face and the outer corners of the eyes. 0 is upright.
export function tilt(points) {
  const slope = (i, j) => Math.atan2(points[j * 2 + 1] - points[i * 2 + 1], points[j * 2] - points[i * 2]);
  return (slope(RANGE.outline[0] + 14, RANGE.outline[0] + 4) + slope(RANGE.eyeA[0], RANGE.eyeB[0])) / 2;
}

// Pixels in, a flat list out. Everything is divided by the picture's height, so camera size doesn't matter.
export function pick(points, frameHeight) {
  const out = new Float32Array(COUNT * 2);
  PICKED.forEach((index, i) => {
    out[i * 2] = points[index].x / frameHeight;
    out[i * 2 + 1] = points[index].y / frameHeight;
  });
  return out;
}
