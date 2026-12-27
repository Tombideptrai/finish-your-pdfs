# With only a chat and the connector

You cannot run anything or see the result, so keep the picture simple enough to be sure of, and do the checks below by arithmetic. Skip `scripts/`, `assets/render/` and `3d-pictures.md`.

## Putting it together

1. Write `index.html` (the page and the SVG), `styles.css` and `script.js`. All CSS goes into the head and all JavaScript to the end of the body, wherever you link them.
2. Copy **only the functions you use** from `assets/kit/kit.js` to the top of `script.js`, word for word: usually `drag`, `load`, `save`, `reportHeight` and `tween`. `drag`, `load`, `save` and `reportHeight` stand alone. `tween` needs the lines `REDUCED`, `tweenRun`, `stopTweens` and `easeInOut`. `make` and `html` need `SVG_NS` and `fillIn`. Do not write your own version of `drag` or `reportHeight`: both hold fixes for real phones.
3. Take the JSON template in `contract.md`, put in the title, one sentence of description and the three files. That is the definition. There is no build step.
4. Save it with `raw: true` (`upload-and-verify.md`), read it back with `get_block_content`, and compare. If the save is refused, the answer names the field: fix that and send the whole definition again.
5. Tell the creator what you could not check, and ask them to open it once on a phone. Offer to fix what they see, and ask for a screenshot.

## Where things land, by arithmetic

- **Text width:** letters x font size x 0.52, or x 0.58 for bold or capitals. "metal's weight" (14 letters) at 15 bold is about 122 units. With `text-anchor="middle"` half of that is on each side. Leave 10% to spare, because the learner's font may be wider.
- **Text height:** the letters go from about 0.75 x size above `y` to 0.25 x size below it. Two lines need baselines at least 1.2 x size apart.
- **Lines of HTML text at 320 px:** (320 - side padding) / (font size x 0.52) letters fit on a line. Lines x font size x line height, plus padding and gaps, is the height. Do this for the **longest** message, then add the picture: 320 x viewBox height / viewBox width. The total should be 530 or less.
- **Labels in a row:** add up their widths plus 10 between each two. More than the space there is? Shorten the words before you shrink the letters.
- **Touch size:** units x 0.89 on a 320 px phone. 44 px needs 50 units.

## Check these in particular

Make a list of every label with its box (left, right, top, bottom), and of every part that moves with its lowest and highest place. Then go through it:

- **Does a moving line or part ever cross a label?** This is the fault that gets missed most, because it is fine at the start and wrong after a few moves. A chart line will pass through any label inside the chart. Put fixed labels outside the plot, at the end of their line, or in a strip that nothing enters. Draw labels last, and give the ones that must stay a patch of background behind them, not only a halo.
- Do labels that follow a handle hit another label at the top or bottom of the range?
- Does every part stay inside the picture at both ends?
- Play it in your head three times: straight to the right answer, two wrong tries first, and one setting at each extreme. Write down what each number shows, and check that every message is true for it.
- **Read the code once as the browser would:** every `id` is used once (a gradient and a group must not share one), every id you look up exists, and every function and constant you use is in the file.
- Can the learner always go on? After every ending there is something to touch, and `complete` is reached.

## Making it look good without 3D

Flat shapes seen exactly from the front are what comes out when nothing is decided, and they look like a diagram. Do at least three of these (for a chart, do them to the things around it and keep the chart itself plain):

- **Show a second side.** Draw boxes, tanks, shelves and tables a little from above: the front as a rectangle, the top as a slanted shape about a quarter as deep (lighter), and one side (darker). Use the same slant for everything.
- **Shade every main thing** with three tones of its colour (lit, middle, dark), light always from the same side, and a soft dark ellipse where it touches the ground.
- **Let something come forward**: an object cut off by the edge of the picture, larger than the rest, in front.
- **Give materials their marks**: grain on wood, a bright edge and a waterline on glass, tape on a carton.
- **Fill the picture** with the thing itself. A strip of empty wall or table is space the thing should have.
