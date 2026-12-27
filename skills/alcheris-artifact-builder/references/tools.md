# What you can make it with

First find out what you have, then take the best row you can. Do not promise a creator a look that your tools cannot make.

| You have | Best picture you can make | How |
|---|---|---|
| **Only a chat and the Alcheris connector** | A drawn scene in SVG or canvas, with light and depth | `look.md`, `assets/scene/pan.html` for the level of finish, and `no-code.md` for putting it together |
| **A computer: you can run Node and Chrome** | Real 3D pictures with soft light, cut into parts that move | `3d-pictures.md` and `assets/render/` |
| **An image maker** (ChatGPT and others) | One painted or photographic background | Make the picture, save it to the media library, draw the moving parts on top |
| **The creator's own photo or drawing** | The real thing, which often beats all of these | Put it in the media library and draw on top of it |

## Inside the activity

The activity is one page with no network, so everything in it is plain browser code. These all work:

| For | Use | Good to know |
|---|---|---|
| Drawings, diagrams, charts | **SVG** | Sharp at any size, easy to label. Slows down past a few hundred moving shapes |
| Many moving things, cut-out pictures | **Canvas 2D** | About 700 small things at 60 pictures a second is fine. Draw from back to front |
| Turning a 3D thing by dragging | **Canvas 2D** with your own few lines of projection, or raw **WebGL** | Enough for a cube, a molecule or a globe |
| Buttons, labels, sliders | **HTML and CSS** | Put labels over a canvas as HTML, so they stay sharp and can be read aloud |
| Movement | CSS transitions, `requestAnimationFrame` | Honour `prefers-reduced-motion` with a finished still |
| Sound | **Web Audio**, short and made in code | Only after a tap, with a way to turn it off |
| Dragging, saving, height | `assets/kit/kit.js` | `drag(node, svgOrCanvas, ...)` gives positions in the picture's own units |

These do **not** work: libraries from a web address (three.js, D3, p5, GSAP), web fonts, remote pictures from other sites, `fetch`, `localStorage`, video from other sites. A library pasted into the file is nearly always too big. three.js is well over the limit, so use it **before**, to make pictures, and not inside the activity.

## Getting pictures in

| Way | When | How |
|---|---|---|
| **Inside the files** | All pictures together under about 110 KB | `"data:image/webp;base64,..."` in `script.js`. It grows by a third, and all files together must stay under 200 KB |
| **The media library** | Anything bigger | Upload once, then use the address you get back in `image.src` or `<img>` |

Uploading to the media library:

- **Alcheris connector on the creator's computer:** `upload_asset(file_path=...)`.
- **ChatGPT:** `upload_chat_image`, for a picture made or attached in the chat.
- **Hosted connector elsewhere:** `upload_asset(content_base64=...)` takes small files, but do not type out a long picture by hand: one wrong character breaks it. Ask the creator to upload the file in Alcheris under Assets and give you its address.

Save pictures as WebP, at about 1.5 times the width they are shown at. Never copy a picture from the web without the right to use it, and ask before you upload anything of the creator's.

## Checking your work

| Tool | What it finds |
|---|---|
| `scripts/build.py` | Not a check, but do it first: puts pictures, `kit.js`, `stage.js` and your code together, and writes the three files, `one.html` and `definition.json` |
| `scripts/play.mjs` | Plays the activity with real clicks and drags, and takes screenshots on the way. Write your own steps |
| `scripts/shoot_scenes.py` | Quick screenshots of activities that go from scene to scene and have a global `enter(k)` |
| `scripts/validate_artifact.py` | Reasons Alcheris would refuse to save it |
| `scripts/frame_check.html` | Height and cut-off problems |
| Your own eyes on the screenshots | Everything else. Look at every one |
