// A water pump station: the smallest scene with everything in it. Change LOOK to see the same thing in clay or as a toy.
import { look, paint, group, box, ball, round, slab, take } from './picture.js';
const LOOK = new URLSearchParams(location.search).get('look') || 'model';
look(LOOK);
const C = LOOK === 'model'
  ? { table: paint('table', '#DEDCD6'), board: paint('board', '#E9E8E4'), line: paint('line', '#A9A7A1'), body: paint('body', '#2B2F36', { shine: 0.5 }), top: paint('top', '#F6F5F2'), metal: paint('metal', '#8C929B', { shine: 0.85 }), ok: paint('ok', '#9FE8D2', { glow: 1.3 }), bad: paint('bad', '#FF4A1C', { glow: 2.4 }) }
  : { table: paint('table', '#5B84C4'), board: paint('board', '#7DB65A'), line: paint('line', '#F3E3B8'), body: paint('body', '#E4573D'), top: paint('top', '#FFF1D6'), metal: paint('metal', '#F2B632'), ok: paint('ok', '#8CF0B0', { glow: 1.4 }), bad: paint('bad', '#FF3B1F', { glow: 2.4 }) };

// the board: thin, with an edge, and a channel cut in it where the water will be drawn live
box([-4, -2.2, -0.45], [4, 2.2, 0], C.board);
const up = LOOK === 'clay' ? 0.05 : 0; // clay is lumpy, so thin things need to stand higher or they sink in
box([-3.2, -0.2, -0.02], [3.2, 0.2, 0.012 + up], C.line); box([-3.2, -0.16, -0.01], [3.2, 0.16, 0.016 + up * 1.4], C.top);

function tank(at) {
  const g = group(at);
  round([[0, 0], [0, 0.85], [0.08, 0.85], [0.08, 0]], C.metal, g);
  round([[0.08, 0], [0.08, 0.68], [1.3, 0.68], [1.34, 0.64], [1.34, 0]], C.body, g);
  round([[1.34, 0], [1.34, 0.72], [1.5, 0.72], [1.54, 0.68], [1.54, 0]], C.top, g);
  for (let i = 0; i < 3; i += 1) box([-0.05, -0.72, 0.3 + i * 0.32], [0.05, -0.66, 0.5 + i * 0.32], C.metal, g, 0.004);
  return g;
}
function pump(at, light) {
  const g = group(at);
  box([-0.6, -0.55, 0], [0.6, 0.55, 0.08], C.metal, g); box([-0.45, -0.4, 0.08], [0.45, 0.4, 0.75], C.body, g, 0.03);
  round([[0.75, 0], [0.75, 0.3], [0.95, 0.3], [1, 0.25], [1, 0]], C.top, g);
  for (let i = 0; i < 5; i += 1) box([-0.05 + i * 0.09, -0.415, 0.2], [-0.02 + i * 0.09, -0.39, 0.6], C.metal, g, 0.003);
  ball([-0.28, -0.41, 0.55], [0.05, 0.03, 0.05], light, g);
  return g;
}
slab([[-0.5, 0], [0.5, 0], [0.4, 0.5], [-0.4, 0.5]], 0.12, C.metal, group([-3.3, 1.4, 0]));

take({
  size: [1200, 760], view: { yaw: 0.5, el: 0.72, target: [0, 0, 0.3], half: 3.1 }, backdrop: { paint: C.table },
  fixed: { tank: tank([3, 0, 0]) },
  parts: { 'pump.on': pump([-0.6, 0, 0], C.ok), 'pump.off': pump([-0.6, 0, 0], C.bad) },
});
