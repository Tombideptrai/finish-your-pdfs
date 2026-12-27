# Making it look like something

## Pick the look by who is learning

| | Playful | Serious |
|---|---|---|
| For | Children, beginners, light topics | Adults at work, professionals, exam subjects |
| Material | Clay, painted toys, cut paper, bold drawing | A precise model, a technical drawing, a real document, a good chart |
| Colour | Several bright ones | White, grey and near black, with **one** strong colour used only for the problem |
| How trouble looks | Smoke, a sinking boat, a worried face | A pile of waiting work, a red reading, a line crossing a limit |
| Words | Everyday words, a small story | The terms people use in that job, each explained the first time |
| Numbers | Few and round | Real units, stated limits, and a small chart when something changes over time |

The same system design problem suits both: a town whose server smokes for a young beginner, and a white model with a pile of orange requests for an engineer.

- **Serious does not mean flat or grey boxes.** Keep the depth, the light and the thing you can touch. What changes is the material, the number of colours and the words.
- **Some subjects have no object.** In finance, statistics, law or writing, the chart, the contract or the page *is* the thing. Make it large and let the learner move the line, mark the clause or shift the date on it. Do not add a coin or a set of scales as decoration.
- **Age is not the only sign.** A light evening course for adults can be playful. When you cannot tell, ask who it is for, or go for the quieter one.
- **State where the numbers come from.** If you made them up so that the puzzle works, tell the creator, so they can check them.

These are two ends, not the only two choices.

## Drawing a recognisable thing in code

You are drawing with SVG shapes, so choose what to show carefully.

1. **Pick the view that shows its outline best.** A car, boat or animal from the side. A table setting or a map from above. A machine or a body part cut open, if the inside is the point.
2. **List its three to five telling features** and draw those. A bicycle is two spoked wheels, a diamond frame, handlebars, a saddle. A teapot is a round belly, a spout, a handle, a lid with a knob. Miss them and it becomes a blob; add twenty more and it becomes noise.
3. **Get the proportions right before the detail.** Block it in with plain shapes on a 100-unit grid, then join them into paths with `C` and `Q` curves. Real things rarely consist of rectangles with equal corners.
4. **Overlap and ground it.** Wheels sit in front of the body and touch the road. A cup hides part of the saucer. Add a ground line, a surface or a shadow.
5. **Two or three tones per material** (base, darker side, small highlight) say "solid" better than an outline, a gradient or a drop shadow.
6. **Keep one hand.** Same line width, same corner softness, same light direction for everything in the picture.
7. **People** need a head, a body with shoulders, and arms and legs that bend. Different heights, hair and clothes make them people instead of tokens. Leave out faces at small sizes, or use two dots.

Build each thing as a function that returns an SVG group with its origin where it touches the ground, so it can be placed, scaled and moved easily.

## Fill the frame

Most generated pictures fail here: small things standing in a row, under an empty sky.

- **Crop in.** The thing the learner works on takes at least half the width of the picture and half its height. Let the edges cut off what is less important: half a boat, a handle, the end of a wall. If a wide view is needed, make the picture's shape wide instead of leaving an empty top.
- **No empty third.** Put your hand over the top third of the picture, then the bottom third. If nothing is lost, crop it, or give the title that place.
- **Three depths.** *Behind*: the place, darker or paler, low contrast, few details. *Middle*: the subject, with the strongest contrast and colour. *In front*: one thing close to the viewer, partly out of the frame.
- **Break the row.** Vary size, height and spacing, overlap things, and put the main one off centre when the idea allows it.
- **Labels still need room.** Plan where each one goes, at its real text length, before you draw. A label never sits on top of a person, an edge or another label.

## Light it

Flat fills under a pale sky make everything look like a sticker. Decide **where the light comes from and what time it is**, write it in a comment, and obey it everywhere:

- Each important thing gets a lit side, its own colour, a darker side, and one small highlight where the light hits. On round things use a gradient across the form; on flat-sided things use separate faces.
- Everything that stands on something has a soft shadow falling away from the light, darkest where it touches.
- The background changes from the lit side to the dark side. A plain rectangle of one colour is not a sky, a wall or water.
- Shadows and highlights are coloured (a warm light has cool shadows). Do not use pure black or white.
- Materials differ: metal has sharp bright bands, cloth and skin soft changes, water a pale reflection near the far edge and darker depth, wood some grain, brick a few odd bricks.

`assets/scene/pan.html` is one scene finished to this level. **Open it and study how it is done**: the light, the three depths, the crop, and the control that is part of the scene. Aim for that level of finish with your own subject, view, palette, type and layout. Do not reuse its kitchen, its greens and copper, or its arrangement. Fine line drawing or bold flat shapes can be right too, when the subject asks for them. They need the same care with composition and depth, made with line weight or tone.

## Make the page part of the scene

- The area around the picture takes its colour from the picture (the ground carries on downwards, the wall carries on upwards), in light and dark mode. A scene on a plain white page looks pasted in. Give the text a colour from the same palette and check its contrast.
- Controls are things in the scene when they can be: a knob, a rope, a door. A button that must be a button takes its colour and shape from the scene.
- **Choose the arrangement for this subject.** Centred title, picture, centred sentence, button is only one possibility, and it is the one everybody gets. Others: the title inside the picture where it is calm; the words on something in the scene (a sign, a receipt, a notebook page); the picture filling the whole frame with a caption over a quiet part; text on the left beside a tall picture; a spread seen from above; no title at all when the first sentence does the work.

## Three hands

These are here to show how different the results can be. Do not reuse them as a house style. Pick or invent the one your subject asks for.

**Flat with an ink outline** (friendly, toy-like; vehicles, shops, stories):

```html
<g stroke="#2a2320" stroke-width="2.5" stroke-linejoin="round">
  <path d="M-34 0C-40-26-28-44 0-44S40-26 34 0Z" fill="#d9573b"/>          <!-- teapot belly, base at y=0 -->
  <path d="M32-30C46-32 44-12 58-40L64-37C56-2 44-6 33-12Z" fill="#d9573b"/> <!-- spout -->
  <path d="M-34-32C-58-40-60-6-34-8" fill="none" stroke-width="7"/>          <!-- handle -->
  <path d="M-16-43Q0-54 16-43Z" fill="#b8432b"/><circle cy="-52" r="4.500" fill="#f1c45c"/>
</g>
```

**Tones without outlines** (calm, natural; plants, food, landscapes, bodies):

```html
<g>
  <ellipse cx="4" cy="1" rx="34" ry="5" fill="#000" opacity=".12"/>          <!-- shadow on the ground -->
  <path d="M-3 0C-5-22-2-40 0-58C2-40 6-22 5 0Z" fill="#6b4a33"/>            <!-- trunk -->
  <path d="M0-104C28-104 40-80 34-62C28-44-26-42-34-60C-42-80-26-104 0-104Z" fill="#4f7d4a"/>
  <path d="M0-104C-26-104-42-80-34-60C-30-52-16-47-2-47C-22-62-20-92 0-104Z" fill="#3d6540"/> <!-- shaded side -->
</g>
```

**Fine technical line** (exact, quiet; machines, physics, buildings, maps):

```html
<g fill="none" stroke="currentColor" stroke-width="1.25">
  <path d="M-60 0H60M-44 0V-8H44V0"/>                                         <!-- bench and base -->
  <circle cy="-44" r="30"/><circle cy="-44" r="26"/><circle cy="-44" r="4"/>  <!-- pulley with groove -->
  <path d="M0-44V-90M-14-90H14M-10-90L-4-97M-2-90L4-97M6-90L12-97"/>          <!-- hanger and ceiling hatching -->
  <path d="M30-44V-14M-30-44V-20" stroke-width="2.5"/>
</g>
```

## Type without web fonts

These are on people's devices already. Choose by character:

| Feels like | `font-family` |
|---|---|
| Clean, close to the app | `"Hanken Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif` |
| Books, history, nature | `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif` |
| Friendly, for beginners | `ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif` |
| Signs, posters | `"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", sans-serif` |
| Instruments, code | `ui-monospace, "Cascadia Code", Menlo, Consolas, monospace` |

Use `font-variant-numeric: tabular-nums` where numbers change. Set headings with `text-wrap: balance`.

## Colour

Start from the real thing: brick, moss, enamel, chalk, tarmac, brass. Think of the light too: the same street has different colours at noon, at dusk and in rain. Pale blue sky with green hills is the default everybody gets, so use it only if it matters. Take one or two strong colours from it and keep the rest close to neutral. Check these pairs: text on its background at 4.5:1 or better, and neighbouring shapes different enough in lightness to be told apart without colour. In dark mode, lighten strong colours used for text; the picture itself can usually stay as it is if it has its own ground.

## Placing words

- The title is the question or the situation in plain words, not the name of the activity.
- **Put the title on a thing that would carry words in that place**: a painted board, a chalkboard, a book cover, a luggage tag, a screen. Give it a material, an edge, a fixing (a rope, a nail, a shelf) and a shadow that follows the scene's light. If nothing there would carry words, use a calm part of the picture. Do not add a title when the first sentence already asks the question.
- **One line leads.** In the message, the first short sentence is clearly bigger (about 1.3 times) and says what happened or what to do. The rest is one or two smaller sentences. Three lines of equal text get skipped.
- **Numbers and results sit on objects too**: a price card, a ticket, a gauge. Keep them near what they measure.
- Do not leave a big empty band under the message. Reserve room for the longest message only, and check that nothing jumps when the text changes.
- A label sits beside what it names, on a clear patch, with a halo if something might pass behind it (`paint-order: stroke; stroke: <background>; stroke-width: 4px`).
- Changing values get a fixed place with room for the longest one.

## Lettering

Choose the title's type by asking who would have made that sign: a sign painter, a printer, a shopkeeper with chalk, a machine maker. Use that face for the title and the leading line, and a plain, readable one for the rest: two at most. Then look at the picture with the *last* font in your list as well, because the first may be missing on the learner's device. The sign must still look right then, so let its material, colour, border and spacing do most of the work. Avoid fake handwriting. It is hard to read when it is small.

## Buttons

1. **First, look for the thing.** Open, pour, wind, lift, sort: the learner does it to the object. Starting again can be an object as well (the next boat waiting, a fresh sheet of paper).
2. **Then, ask if it is needed.** After a right answer the activity can go on by itself after about two and a half seconds. Keep the button if there is something to read.
3. **If a button stays**, make it from the scene's materials, with the same corners, colours and light as the things in the picture, and name it after what it does.

An object used as a control needs `role="button"`, `tabindex="0"`, an `aria-label`, Enter and Space, a visible focus mark, at least 44 px to touch, and a sign that it can be touched (an arrow, a tag, a ring or a small movement).
