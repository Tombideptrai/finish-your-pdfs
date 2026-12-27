# 3D pictures, cut into parts

For when you can run code. You describe simple shapes, the picture maker lights them properly, and you get a background plus see-through cut-outs with their own shadows. The activity then moves real pictures around, at the cost of a small image file.

`assets/render/` holds everything. It runs on the computer you are on and opens no outside address.

## Once

```
copy assets/render/ to a work folder, then in it:
npm install three@0.187
pip install pillow numpy
```

Installing puts files on the creator's computer, so say so first. It also needs Node 18 or later and Chrome, Edge or Chromium.

## Each time

```
node render.mjs example.js out --preview     one quick picture. Look at it, change the scene, repeat
node render.mjs example.js out               every part by itself (seconds with a graphics card)
python cut.py out art                        art/base.webp, parts.webp, parts.json, check.png
```

No graphics card: add `--software --passes 16 --scale 0.8`. It is much slower, so give it `--wait 300`.

Other states: `--preview --show pump.off`. For things that travel over different surfaces, add `--no-shadow truck` to `cut.py` and draw a soft dark ellipse live: a cut-out shadow is only right where it was taken.

Look at `art/check.png` before going on. It is put together from the cut-outs, so it should look the same as the preview.

## The scene file

Start from `example.js`, a small pump station. `z` is up, the camera looks from the front, and one unit is about the size of a fist on a table. Keep the scene within about 5 units of the middle, or shadows go missing.

```js
look('model');                                   // or 'clay' or 'mini'. Always first
const white = paint('white', '#F6F5F2');         // a name of its own for every paint
const g = group([1, 0, 0]);                      // everything that comes, goes or changes is a group
box([-.5, -.5, 0], [.5, .5, 1], white, g);       // two opposite corners
round([[0, 0], [0, .6], [1, .6], [1, 0]], white, g);   // [height, radius] from bottom to top
take({ view, size, parts: { 'pump.on': a, 'pump.off': b }, fixed: { tank }, backdrop: { paint: table } });
```

- **`parts`** are cut out and left out of the background. `pump.on` and `pump.off` are two states of one part.
- **`fixed`** things stay in the background and are cut out as well, so that moving things can pass behind them.
- Anything that moves in large numbers (beads, water, cars) is drawn live in the activity, not here.

| Look | For | Colours that suit it |
|---|---|---|
| `clay` | Children, stories, nature | Warm and strong. Thin flat things sink into the lumps, so make them 0.05 or thicker |
| `mini` | Towns, transport, how things work | Clean, bright, like painted wood |
| `model` | Adults and professionals | White `#E9E8E4`, graphite `#2B2F36`, steel `#8C929B`, and one strong colour for the problem |

## What makes the picture good

- **Telling features first.** A server rack is slots, lights and a flat top. Five or six small parts make a box into a thing. Repeat small parts with a loop.
- **Crop in.** The board fills the picture from side to side. An empty table around a small model is the usual mistake: lower `half` until it nearly touches the edges.
- **Things that travel must be whole in the scene.** A truck half out of the picture is cut in half, and `cut.py` says so. Put it fully inside to photograph it, then move it live.
- **Leave clear ground** where labels, traffic and empty places go. Tall things go at the back.
- **What the learner watches must not be hidden.** If a queue forms behind a tall part, turn the scene or move the part.
- **Empty places are marked on the background**, with a thin outline and a small plus.
- Leave words out of the picture. Labels are HTML on top, so they stay sharp and can change.

## Hard materials

- **Water and glass are not rendered.** Render the frame, the rim and the thing in it. Draw the water live: a see-through colour that is darker lower down, a lighter surface with a bright front edge, and one pale upright streak for glass.
- **Half-sunk things:** draw the thing whole, then the water in front of it with the same colour at about half strength, from the waterline down. Draw the front rim of the tank last.
- **Metal** needs `paint(name, colour, { metal: true })`. Shine alone looks like stone.
- **Hollow things:** `bowl(...)`, or `skin(rings)` for a hull or a bottle.

## In the activity

Paste `assets/render/stage.js` into `script.js`. It gives you the same camera as the picture:

```js
const stage = makeStage(canvas, baseImage, partsImage, DATA);   // DATA is parts.json
stage.background();
stage.stamp('s_pump');                           // shadow first, for every part that is there
things.sort((a, b) => b.d - a.d);                // then things and moving beads together, back to front
stage.stamp('o_pump.on');
const p = stage.see(1, 0, 1.2);                  // where a point of the scene is, for labels and touch areas
```

- `stage.move('o_carton', [0, 0, 0], [1, 0, .4])` draws a part somewhere else, or many times.
- `stage.lay(node, corner, right, down)` lays an HTML label or a chart on a slanted surface. A chart that is a real board in the scene works well. Call it again when the width changes.
- Sort by `stage.depth(x, y)` of the point where a thing stands.
- Give live-drawn beads the colours and light direction of the picture, and a soft shadow on the ground. Shiny balls on a matt model look pasted in.
- Touch areas are HTML buttons placed with `see()`, at least 44 px on a phone.
- On a phone, shorten labels to the number, and check that none overlap.

Then put the pictures in: see "Getting pictures in" in `tools.md`.
