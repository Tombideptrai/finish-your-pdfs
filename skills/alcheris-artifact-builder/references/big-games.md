# Big games: a board with controls over it

For a game with a board, parts to place, goals and numbers. A small activity (one picture, one or two controls) does not need this page: let its height follow its content.

**Put it in the interactive panel** (`rightPanelMode: "artifact"` on a split page), with the explanation on the left. The learner can drag that panel wider and narrower while playing: from 440 px to most of the screen. On a phone there is no side panel, and the game sits in the page at about 330 to 380 px wide.

## Lay it out like a game, not like a web page

The board fills the whole frame. Everything else floats over it, at the edges:

| Piece | Where | Keep it small |
|---|---|---|
| Parts to place | a row along the bottom | picture, name, price. What a part does goes in the message when it is picked |
| Goals | a top corner | three short lines with live numbers: "Cost: $150 of $400" |
| Message and its button | above the parts, or in an empty corner of the board | one bold sentence and one or two more |
| Chart | a small one beside the goals | a tap opens it large, over the game, with a Close button that Escape also presses |

**No boxes behind them, if possible.** Let the words, the chart and the parts lie straight on the scene, so that they take no space from it. Then:

- The empty edge of the board may run under the words. What the learner taps or reads (places, pieces, labels) may not.
- Draw calm ground there: one light or one dark tone, no detail. Put a soft glow in the ground's own colour behind the letters (`text-shadow`), for where the board's edge passes under them.
- Measure the contrast against the finished picture, at least 4.5 to 1, also for red words and parts that are used up. Greys and reds that work on white are usually too faint here.
- Only the main button, and the part that is picked, are filled. If the scene is busy everywhere, use a card that lets some of it through.
- The empty space around the words must let taps through to the board: `pointer-events: none` on the group, `auto` on its buttons.

**Let the learner fold the goals and the message.** A small arrow on the goals and on the message (`aria-expanded`, at least 40 px to tap) folds each to one line: "1 of 3 goals met", or the bold sentence with its button. Never fold away a button the learner needs. Arrange again after folding, so that the board grows into the space.

Never stack these under the board. The learner has to see the board change and the numbers move at the same moment.

## Fill the room, at any size

The player says how much height can be used without scrolling, and says it again whenever that changes:

```css
main { position: relative; overflow: hidden; height: var(--alcheris-room, 640px); }
```
```js
addEventListener('alcheris-room-change', arrange);          // the height changed
new ResizeObserver(arrange).observe(document.querySelector('main')); // the width changed
```

- `AlcherisArtifact.getRoom?.()` gives the same number, or `null` before the first measure. Always keep the fallback (`640px`): an older player does not send it.
- The room does not depend on your height, so using it cannot make the frame grow by itself. `100vh`, `innerHeight` and height media queries still do. Never use those.
- Do the arranging in one function that can run many times a second. Do not start the game again: the learner is in the middle of it.

## Let the code find the board's place

Fixed breakpoints fail between the sizes you tried. Instead:

1. Measure where each control is now (`getBoundingClientRect`), and add 8 px around it.
2. Find the largest scale at which the board, with its labels, fits in the frame without touching any control. Try the middle of the range, then halve it, 8 times; at each scale try a grid of positions. Test the outlines of the pieces and places, not one box around the board: a board seen at an angle leaves two corners empty, and the controls belong there. The whole board still stays inside the frame.
3. Have two or three arrangements of the controls (parts with the picture beside the name, or above it; goals in a corner, or across the top) and use the one that gives the largest board.
4. If the smallest place to tap would be under 40 px, make the frame taller, 20 px at a time. A little scrolling is better than a game nobody can hit.

Then draw the board, and place its buttons and labels, with that one scale and offset.

- **Keep room for the longest message.** Measure the longest one once per arranging, and keep that much free. The card itself can be as short as its words. Otherwise the board jumps with every sentence.
- **Draw more ground than the board needs**, on every side, about one and a half times its width and twice its height. An edge of the picture in the middle of the panel looks broken.
- **Labels meet when the board is full or small.** After placing them, look for two that touch, and then leave the names out and keep the numbers.
- Text stays 12.5 px or more. When space runs out, show fewer words ("$20" for "$20 a month"), not smaller ones.

## Check it

Play the game to the end at 720 x 600 and 390 x 600. Then run it through many sizes, with every part placed:

```js
await g.sizes({ controls: ['#goals', '#say', '#parts'], keep: ['.place', '.label'], labels: '.label' });
```

It resizes the open game to ten panel and phone sizes, and adds an error to the report when a control covers something in `keep`, when two labels run into each other, or when the game is taller than its room.
