# How Alcheris frames an artifact

Source of truth: `frontend/src/features/block/artifact/ArtifactBlock.jsx` and `artifactContract.js` in the lesson-maker repo. If behaviour here disagrees with the code, trust the code and update this file.

## Two framing modes

`ArtifactBlock` renders the iframe with `adaptiveHeight = isFullPanelMode || isEditable || suppressTracking || fitsContent`. `fitsContent` is true unless your code uses the frame's height anywhere (`100vh`, `innerHeight`, a height media query).

| Where | Mode | Frame size |
|---|---|---|
| Student player, inline in a page or beat | adaptive | same as the editor below |
| The same, when the code uses the frame's height | fixed | `width: 100%`, `aspect-ratio: <preset>` (portrait 9/16, square 1), and anything taller is cut off |
| Editor canvas (`isEditable`) | adaptive | height = reported content height (max 8192px) |
| Teacher preview (`?preview=1`, so `suppressTracking`) | adaptive | same |
| Full panel (`rightPanelMode: artifact`) | adaptive, inside a stage fitted to the preset ratio | same |

In adaptive mode the injected bridge reports
`max(body.offsetHeight, bottom of body's last child + body padding-bottom)` through a `ResizeObserver` on `<html>` and `<body>`, and the host sets the iframe height to that value.

The host also injects this CSS, which overrides any height you give `html` or `body`:

```css
html, body { width: 100%; height: auto !important; min-height: 0 !important; margin: 0; overflow: hidden !important; }
```

## Why `100vh` breaks

In adaptive mode, `100vh` equals the current iframe height. A root sized `height: 100vh` reports exactly the frame height it was given, so the loop never shrinks. The frame stays at its first size. That first size is usually the preset-ratio frame from before the first report, computed at whatever width the panel had then (for example a wide single-column page before it went split). The visible result is a frame two or three times taller than the content, with the drawing centred in a huge empty band. If anything adds a few pixels on each report, it grows instead.

Content sized from the width has a fixed natural height for a given width, so both modes agree.

## Sizing from the width

Let the page be as tall as its content, and let the picture take its height from its own shape:

```css
html, body { margin: 0; }                     /* no height, and no overflow: hidden */
#app { max-width: 720px; margin: 0 auto; }    /* wider only makes the picture taller than the screen */
svg.picture { display: block; width: 100%; height: auto; }  /* height follows the viewBox */
```

- A phone frame is 320 x 569. If the words and controls need 190 px, the picture can be about 340 px tall, so a `viewBox` near square works. A taller one needs a cap: `max-height: calc(100vw * 16 / 9 - 230px)`, where 230px is everything that is not the picture plus a margin.
- Do not turn scrolling off yourself. The player already does, and it gives the frame the height you report. With `overflow: hidden` in your own CSS, anyone who opens the file by itself in a short window loses the bottom of it.
- In a wide column there is spare room at the bottom of the frame. That is fine, because content is top-aligned.
- With a `square` preset the frame is as tall as it is wide.

## Filling the panel

A big game can fill the panel instead. The host sends the height that can be used without scrolling (the panel's inside, or the visible part of the lesson page less 120 px for its controls) as `--alcheris-room` and the event `alcheris-room-change`, and again whenever it changes. See `big-games.md`.

## Phones

The mobile path (`mobileLearningBeats.js`) renders artifacts with `mobileBehavior.mode: "full"` inline, at the phone's content width. Aim to fit the 9:16 shape, which is about one screen:

| Device | Frame (9:16) |
|---|---|
| Small Android | 320 × 569 |
| iPhone 14/15 (390 screen, about 343 content) | 343 × 610 |
| Large phone (430 screen, about 383 content) | 383 × 681 |

Headers and controls that are fine on desktop can eat a third of a phone frame. Tighten them under `@media (max-width: 420px)` so that the picture keeps its size.

`mobileBehavior.mode` options: `full`, `viewer`, `simplified` (treated as `viewer`), `desktop_recommended`, `desktop_required`. Use `desktop_*` only when the activity truly cannot work by touch at phone width.

## Measuring

`scripts/frame_check.html` loads your built artifact in fixed frames (320×569, 343×610, 620×1102) and in an adaptive frame that copies the host loop. For each one it steps through every tab and step and reports:

- `tallest`: the largest content height across steps,
- `fits`: `tallest <= frame height` (fixed frames only),
- `minScale`: the smallest SVG scale factor (drawing size ÷ `viewBox` size),
- for the adaptive frame, whether the height settled (it should be identical across samples).

It steps through activities that use the names `.artifact`, `.tab`, `#next` and `svg#stage`. For any other markup it measures the opening state only.
