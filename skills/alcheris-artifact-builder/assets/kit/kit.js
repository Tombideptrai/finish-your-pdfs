/* Alcheris activity kit: behaviour only. Paste at the top of script.js and use what you need. */
const SVG_NS = "http://www.w3.org/2000/svg";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* make("g", { transform: "…" }, child, "text") builds an SVG element; html("p", {...}, …) an HTML one. */
const fillIn = (node, attrs, kids) => {
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  node.append(...kids.flat().filter((k) => k != null));
  return node;
};
const make = (tag, attrs, ...kids) => fillIn(document.createElementNS(SVG_NS, tag), attrs, kids);
const html = (tag, attrs, ...kids) => fillIn(document.createElement(tag), attrs, kids);

/* await tween(800, (t) => {...}) runs t from 0 to 1. stopTweens() ends every running one (call it when leaving a step);
   a stopped tween never resolves, so code after its await does not run. */
let tweenRun = 0;
const stopTweens = () => { tweenRun += 1; };
const easeInOut = (t) => t * t * (3 - 2 * t);
function tween(ms, step, ease = easeInOut) {
  const run = tweenRun;
  return new Promise((done) => {
    if (REDUCED) { step(1); done(); return; }
    const t0 = performance.now();
    requestAnimationFrame(function frame(now) {
      if (run !== tweenRun) return;
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      step(ease(t));
      if (t < 1) requestAnimationFrame(frame); else done();
    });
  });
}

/* Drag on an SVG shape. move and end get {x, y} in viewBox units. Follows the finger over the whole window,
   because on phones it soon leaves a small shape. Give the shape a generous transparent hit area.
   end also gets { moved, cancelled }: not moved means a tap, cancelled means the phone took the finger away.
   Handle taps there: a "click" listener on the same shape does not fire on phones. */
function drag(node, svg, { start, move, end }) {
  node.style.touchAction = "none";
  node.style.cursor = "grab";
  node.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); // some phones ignore touch-action inside an SVG
  const at = (e) => {
    if (!svg.getScreenCTM) { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.x) / r.width) * (svg.width || r.width), y: ((e.clientY - r.y) / r.height) * (svg.height || r.height) }; } // a canvas: its own pixels
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y };
  };
  node.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    start?.(at(e));
    let moved = false;
    const onMove = (ev) => { ev.preventDefault(); moved ||= Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 6; move?.(at(ev)); };
    const onEnd = (ev) => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onEnd);
      removeEventListener("pointercancel", onEnd);
      end?.(at(ev), { moved, cancelled: ev.type === "pointercancel" });
    };
    addEventListener("pointermove", onMove, { passive: false });
    addEventListener("pointerup", onEnd);
    addEventListener("pointercancel", onEnd);
  });
}

/* The learner's saved progress: a plain object you choose, or {}. Check what you read back. */
const load = () => window.AlcherisArtifact?.getState?.() || {};
const save = (state) => window.AlcherisArtifact?.saveState?.(state);

/* Tell the player how tall the activity is, now and whenever it changes. Call once with the root element. */
function reportHeight(root) {
  let timer = 0, width = -1;
  const send = () => { const h = Math.ceil(root.getBoundingClientRect().height); if (h > 0) window.AlcherisArtifact?.resize?.(h); };
  const soon = () => { clearTimeout(timer); timer = setTimeout(send, 60); };
  new MutationObserver(soon).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden", "class"] });
  addEventListener("resize", soon);
  setInterval(() => { if (innerWidth !== width) { width = innerWidth; soon(); } }, 500); // the player may open the frame at 0 px
  [30, 400, 1500].forEach((ms) => setTimeout(send, ms));
}
