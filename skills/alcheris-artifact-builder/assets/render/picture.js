// What a scene file uses. See example.js, and references/3d-pictures.md.
import { T, Rand, mat, ringsG, ballG, boxG, latheG, prismG, root, E, put, weld, studio, log } from './kit.js';
export { T, Rand };

// The three looks. Each is a material, lamps and a lens.
const LOOKS = {
  clay: { mat: {}, lamps: [[[-5.5, -7, 8.7], [0, 0, 0.4], 1700, 1.5, '#FFE6C4', 4096], [[6.5, -6.5, 4.6], [0, 0, 0.5], 260, 3, '#CFE0FF', 2048], [[3, 6, 7], [0, 0, 0.8], 300, 2, '#FFF2DC', 2048]], sky: ['#E6EAF2', 0.42], bounce: ['#ead4b8', '#c98a60', 0.5], fstop: 0.35, exposure: 1.2, bevel: 0.05, lump: 0.03 },
  mini: { mat: { rough: 0.5, spec: 0.6, ridge: 0, dent: 0.06, smooth: true }, lamps: [[[-5.5, -7.5, 8.5], [0, 0, 0.3], 1700, 1.2, '#FFE9C8', 4096], [[7, -7, 5], [0, 0, 0.5], 260, 3, '#BFD0FF', 2048], [[3, 7, 6], [0, 0, 0.8], 300, 2, '#FFE0C0', 2048]], sky: ['#DCE6FF', 0.42], bounce: ['#FFF4E2', '#6B7B4A', 0.45], fstop: 0.22, exposure: 1.2, bevel: 0.025, lump: 0 },
  model: { mat: { rough: 0.62, spec: 0.35, ridge: 0, dent: 0, smooth: true }, lamps: [[[-6, -6.5, 9], [0, 0, 0.3], 1750, 1.3, '#FFF6EA', 4096], [[7, -7, 5], [0, 0, 0.5], 200, 3, '#DDE6FF', 2048], [[3, 7, 6], [0, 0, 0.8], 260, 2, '#FFFFFF', 2048]], sky: ['#EEF2F8', 0.4], bounce: ['#FFFFFF', '#B9B6AF', 0.42], fstop: 0.4, exposure: 1.08, bevel: 0.018, lump: 0, crisp: true },
};
let L = LOOKS.model;

/** Call first. 'clay', 'mini' (painted toy) or 'model' (precise, for adult and professional subjects). */
export const look = (name) => { if (!LOOKS[name]) throw Error('look: ' + name); L = LOOKS[name]; };
/** A material. name must be unique. shine 0 to 1 (0.3 paper, 0.8 metal). glow makes a lamp (1 to 3). metal: true mirrors a made-up room. */
export function paint(name, color, { shine, glow, metal } = {}) {
  const m = mat(name, color, { ...L.mat, ...(shine === undefined ? {} : { rough: 0.75 - shine * 0.5, spec: 0.2 + shine * 0.75 }) });
  if (glow) { m.emissive = new T.Color(color); m.emissiveIntensity = glow; }
  if (metal) { m.metalness = 0.92; m.roughness = shine === undefined ? 0.34 : 0.6 - shine * 0.45; m.envMap = room(); m.envMapRotation = new T.Euler(Math.PI / 2, 0, 0); m.envMapIntensity = 0.8; }
  return m;
}
let roomMap; // bright windows above, a dark line at eye height, a warm floor: metal looks like stone without something to mirror
function room() {
  if (roomMap) return roomMap;
  const W = 64, H = 64, d = new Float32Array(W * H * 4);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const v = j / H, win = v > 0.6 && v < 0.85 && ((i / W) * 4) % 1 < 0.45 ? 5 : 0, c = v < 0.42 ? [0.42, 0.34, 0.27] : v < 0.54 ? [0.1, 0.13, 0.18] : [0.75, 0.85, 1];
    for (let k = 0; k < 3; k += 1) d[(j * W + i) * 4 + k] = c[k] + win;
    d[(j * W + i) * 4 + 3] = 1;
  }
  roomMap = new T.DataTexture(d, W, H, T.RGBAFormat, T.FloatType); roomMap.mapping = T.EquirectangularReflectionMapping; roomMap.magFilter = roomMap.minFilter = T.LinearFilter; roomMap.needsUpdate = true;
  return roomMap;
}
/** A group to put shapes in. Everything the learner adds, moves or switches is its own group. */
export const group = (at = [0, 0, 0], turn = 0, parent = root) => E(at, parent, [0, 0, turn]);
/** A box between two opposite corners. */
export const box = (a, b, m, g = root, bevel = L.bevel) => put(boxG(b.map((v, i) => v - a[i]), bevel, L.lump, L.crisp), m, g, a.map((v, i) => (v + b[i]) / 2));
/** A ball, or an egg when size is [x, y, z]. */
export const ball = (at, size, m, g = root, detail = 28) => put(ballG(size, L.lump, detail), m, g, at);
/** Anything round about an upright line: [[height, radius], ...] from bottom to top. Cups, tanks, trees, columns. */
export const round = (profile, m, g = root, at = [0, 0, 0]) => put(latheG(profile, null, L.lump, 96), m, g, at);
/** A skin over rings of points: [[[x, y, z], ...], ...], every ring with the same count. For hulls, bottles, bodies. Go up the outside and down the inside to make it hollow. */
export const skin = (rings, m, g = root, at = [0, 0, 0]) => put(ringsG(rings, L.lump), m, g, at);
/** An open bowl, cup or tray. */
export const bowl = (radius, height, wall, m, g = root, at = [0, 0, 0]) => round([[0, 0], [0, radius * 0.7], [height * 0.3, radius * 0.92], [height, radius], [height, radius - wall], [height * 0.35, radius * 0.92 - wall], [wall, radius * 0.7 - wall], [wall, 0]], m, g, at);
/** A flat outline [[x, z], ...] given a thickness and stood up facing the camera. Roofs, signs, brackets. */
export const slab = (outline, thick, m, g = root, at = [0, 0, 0]) => put(prismG(outline, thick, Math.min(L.bevel, thick / 5)), m, g, at);

/**
 * Takes the pictures.
 *   view   { yaw, el, target: [x, y, z], half }   half = half the height of the picture, in scene units
 *   size   [width, height] in pixels, before --scale
 *   parts  { name: group }   each is cut out by itself. 'pump.on' and 'pump.off' are two states of one part
 *   fixed  { name: group }   always there, but moving things can pass behind it
 * With --preview it takes one picture, preview.jpg, with every part in its first state.
 */
export async function take({ view, size = [1200, 800], parts = {}, fixed = {}, backdrop }) {
  const q = new URLSearchParams(location.search), passes = +(q.get('n') || 48), scale = +(q.get('scale') || 1), D = 30;
  const { yaw = 0.5, el = 0.72, target = [0, 0, 0.3], half = 4 } = view;
  if (backdrop) box([-26, -26, -1.6], [26, 26, backdrop.z ?? -0.5], backdrop.paint, root, 0.01);
  weld();
  const W = Math.round(size[0] * scale), H = Math.round(size[1] * scale);
  const st = studio({ W, H, N: passes, lamps: L.lamps, sky: L.sky, bounce: L.bounce, focus: target, fstop: L.fstop, lens: (18 * D) / half, exposure: L.exposure });
  const cam = [target[0] + D * Math.sin(yaw) * Math.cos(el), target[1] - D * Math.cos(yaw) * Math.cos(el), target[2] + D * Math.sin(el)];
  const flat = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }), black = flat(0), white = flat(0xffffff), sky = root.background;
  const meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push([o, o.material]); });
  let tone = 0, raw = false; Object.defineProperty(st.R, 'toneMapping', { get: () => (raw ? T.NoToneMapping : tone), set: (v) => { tone = v; } });
  const inside = (o, g) => { for (; o; o = o.parent) if (o === g) return true; return false; };
  const snap = async (name, only) => {
    if (only) { raw = true; root.background = new T.Color(0); for (const [o] of meshes) o.material = inside(o, only) ? white : black; }
    await st.shoot(cam, target); await st.save(name + '.jpg', 0.96);
    raw = false; root.background = sky; for (const [o, m] of meshes) o.material = m;
  };
  const show = (...names) => { for (const k in parts) parts[k].visible = names.includes(k); };
  const names = Object.keys(parts), firsts = names.filter((n, i) => names.findIndex((m) => m.split('.')[0] === n.split('.')[0]) === i);
  await fetch('/save?scene.json', { method: 'POST', body: JSON.stringify({ view: { w: W, h: H, yaw, el, far: D, half, at: target }, parts: names, fixed: Object.keys(fixed) }) });
  if (q.get('f') === 'preview') { const want = q.get('show'); show(...(want ? want.split(',') : firsts)); await snap('preview'); return log('DONE'); }
  show(); await snap('base'); for (const n in fixed) await snap('m_' + n, fixed[n]);
  for (const n of names) { show(n); await snap('f_' + n); await snap('m_' + n, parts[n]); }
  await log('DONE');
}
