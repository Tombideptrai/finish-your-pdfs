/* Paste into the activity's script.js. Draws the cut-out pictures and tells you where a point of the scene is on screen.
   DATA is the contents of parts.json. */
function makeStage(canvas, base, sheet, DATA) {
  const V = DATA.view, pen = canvas.getContext("2d"), { sin, cos } = Math;
  canvas.width = V.w; canvas.height = V.h;
  const eye = [sin(V.yaw) * cos(V.el), -cos(V.yaw) * cos(V.el), sin(V.el)], right = [cos(V.yaw), sin(V.yaw), 0], up = [-sin(V.yaw) * sin(V.el), cos(V.yaw) * sin(V.el), cos(V.el)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return {
    pen,
    /* Where (x, y, z) of the scene is in the picture, and how many pixels one unit is there. For HTML labels: left = x / V.w * 100 + "%". */
    see(x, y, z = 0) {
      const v = [x - V.at[0], y - V.at[1], z - V.at[2]], unit = (V.h / 2 / V.half) * (V.far / (V.far - dot(v, eye)));
      return { x: V.w / 2 + dot(v, right) * unit, y: V.h / 2 - dot(v, up) * unit, unit };
    },
    /* Draw things in order of depth, largest first: that is back to front. */
    depth: (x, y) => -x * sin(V.yaw) + y * cos(V.yaw),
    background() { pen.globalAlpha = 1; pen.drawImage(base, 0, 0, V.w, V.h); },
    /* stamp a part somewhere else: from and to are points of the scene. Use it for things that travel, or to draw one carton many times.
       Right for short distances: far from its own place a part would show a slightly different side. */
    move(name, from, to, alpha = 1) {
      const a = this.see(...from), b = this.see(...to), k = b.unit / a.unit, [x, y, w, h, X, Y] = DATA.bits[name];
      pen.globalAlpha = alpha; pen.drawImage(sheet, x, y, w, h, b.x + (X - a.x) * k, b.y + (Y - a.y) * k, w * k, h * k); pen.globalAlpha = 1;
    },
    /* Lays an HTML label or an SVG chart on a surface: at is its top left corner, right and down are where one unit goes along the surface.
       Set transform-origin: 0 0; position: absolute; left: 0; top: 0. One CSS pixel of the element becomes 1/px of a unit. */
    lay(node, at, right, down, px = 100) {
      const s = canvas.clientWidth / V.w, o = this.see(...at), r = this.see(...at.map((v, i) => v + right[i])), d = this.see(...at.map((v, i) => v + down[i]));
      node.style.transform = `matrix(${[(r.x - o.x) / px, (r.y - o.y) / px, (d.x - o.x) / px, (d.y - o.y) / px, o.x, o.y].map((v) => v * s).join()})`;
    },
    /* stamp("s_pump") for the shadow, stamp("o_pump.on") for the thing. dy lifts it, for dropping in. */
    stamp(name, dy = 0, alpha = 1) { const [x, y, w, h, X, Y] = DATA.bits[name]; pen.globalAlpha = alpha; pen.drawImage(sheet, x, y, w, h, X, Y + dy, w, h); pen.globalAlpha = 1; },
  };
}
