---
name: alcheris-artifact-builder
description: Build, fix, and ship Alcheris artifact blocks (sandboxed HTML/CSS/JS learning objects such as simulations, explorers, games, step-through animations and build-it activities) that look good, teach something, and fit the host frame on desktop, in the editor, and on phones. Use this whenever you create or edit an `artifact` block for an Alcheris lesson, turn an idea into an interactive or animated activity, or debug an artifact that looks generic, is cut off, keeps growing taller, shows empty gaps, looks tiny on mobile, or won't save. The lesson-agent skill decides *whether* a lesson needs an artifact; this skill covers *how* to build one.
---

# Alcheris artifact builder

An artifact is a small HTML/CSS/JS app in a sandboxed iframe inside a lesson. You decide how it looks and works. This guide holds the few technical rules the player needs, and a way of making design decisions so that the result does not look like every other generated activity.

**The creator's wishes come first.** If they describe a style, show a reference or ask for something this guide advises against, do what they ask. The design advice below fills in what they left open.

**What to read:** with only a chat and the Alcheris connector, read `references/look.md`, `references/no-code.md`, `references/contract.md`, `assets/scene/pan.html` and `assets/kit/kit.js`, and skip the rest until you need it. If you can run code, read `look.md`, `tools.md` and `3d-pictures.md`.

| Path | What it is |
|---|---|
| `references/look.md` | How to draw recognisable things in code, choose type and colour, and three worked drawings in different styles. **Read it before you write any markup.** |
| `references/tools.md` | **What you can use to make the picture and the activity**, by what you have: only code, a computer, an image maker. Read it second. |
| `references/3d-pictures.md` | How to make real 3D pictures with light and depth (clay, painted toy, precise model) and cut them into moving parts. For when you can run code. |
| `assets/render/` | The picture maker those pictures come from, with a working example. |
| `assets/scene/pan.html` | One small scene drawn to a finished level: light, depth, crop, and a control that belongs to the picture. **Study it for the level of finish, not to copy its look.** |
| `assets/kit/kit.js` | Behaviour only: tweens, phone-safe dragging, remembering progress, reporting height. It has no layout and no styles. |
| `references/no-code.md` | **Only a chat and the connector? Read this before you design.** How to put the files together, check the layout by arithmetic, and save. |
| `references/contract.md` | Definition fields, save rules, the bridge. Read before saving, or when a save is rejected. |
| `references/big-games.md` | A game with a board, parts and goals: how to lay the controls over the board and fit any panel size. Read it before you plan such a game. |
| `references/frame-and-sizing.md` | How the host sizes frames. Read when layout misbehaves. |
| `references/upload-and-verify.md` | Connector calls for adding and checking artifact blocks. |
| `scripts/` | `build.py` (puts it together), `play.mjs` (plays it with real clicks), `validate_artifact.py`, `shoot_scenes.py`, `frame_check.html`, for when you can run code. |

There is deliberately no page template or stylesheet to copy. Each activity gets the layout its subject needs.

## 1. Decide before you code

Answer these six in a few lines each, for yourself:

1. **What does the learner do, and what do they notice because of it?** One action, one discovery. "Drags the outlier; the average chases it and the median stays."
2. **What real thing is this about?** Name the object, place or person a learner would picture. For an abstract idea, pick the everyday situation where it happens, or use the chart, page or contract itself when that is what people work with. That thing is the picture. It is drawn so that someone recognises it with all the labels removed.
3. **How does the action happen on the picture?** The learner moves a part of the thing itself: opens the gate, pours the water, slides the person along the row. A slider or button beside a picture is second best.
4. **What does this subject look like?** Think of where the subject lives (a workshop drawing, a kitchen, a field guide, a shop receipt, a night sky) and take the colours, type and line quality from there. Write down 3 to 5 colours with a job each, one type choice, one line about how things are drawn, where the light comes from, and how the page is arranged (not automatically centred title, picture, sentence, button).
5. **Who is it for?** Pick the look by audience before subject. Children and light topics can be playful. Adults and professionals need to be taken seriously: see "Pick the look by who is learning" in `look.md`.
6. **What would the obvious generated version look like?** Usually a white page with small flat objects under a pale blue sky, or a white card, a small label, a bold title, a grey sentence, a bordered box, indigo buttons and progress dots. Now check your answer to 4 is not that.

If two activities in the same lesson would come out with the same layout and colours, change one, unless they are meant as a set.

## 2. Make it look good

- **The picture is the biggest thing on the screen**, roughly half the height or more. Controls, titles and feedback are quieter than it. Let it run to the edges when it can; it rarely needs a box around it.
- **Draw things, not stand-ins.** A labelled circle is not a runner and a rounded rectangle is not a drawer. If a thing matters to the idea, give it its telling features (see `look.md`). Emoji are not illustrations: they look different on every device.
- **Crop in, light it, give it depth.** The subject is large, lit from one side, with something behind and something in front. This is what separates a finished picture from clip art; `look.md` shows how.
- **Scale and ground.** Things stand on something, overlap sensibly and have believable relative sizes. Nothing floats in empty white unless it should.
- **Colour has a job.** The same idea keeps the same colour in the picture, the numbers and the words. Correct and wrong are not told by colour alone. Leave most of the picture in calm colours so that the part that matters stands out.
- **Lettering that belongs to the scene, two or three sizes.** The title sits on something that would carry words there (a board, a card, a page). The first sentence of each message is clearly bigger than the rest. Text inside an SVG uses the same family (`font-family: inherit`).
- **Few words.** One sentence says what to do. Say it once. Put short labels on the picture next to what they name. Feedback replaces the instruction in the same place.
- **Objects before buttons.** The learner touches the thing itself, also to start again. If a button must stay, show one main button at a time (a quiet "Show me" or "Skip" beside it is fine), made from the scene's materials and named after what it does ("Open the lower gate").
- **Motion shows the idea**: water rises, coins stack, the average slides. Not decoration on the frame.

Habits that make an activity look machine-made. Use one only when the subject or the creator calls for it: a small capitals label above the title; every piece of content in its own bordered or grey rounded box; boxes inside boxes; default indigo or purple; gradients and glows as decoration (a gradient that models light on a surface is fine); a coloured stripe down one side of a card; pill shapes for everything; a Back / dots / Next bar under a single-screen activity; the instruction repeated under the picture.

## 3. Make it teach

- **Let them act first**, then name what they saw. The first thing to touch is obvious in about 3 seconds and reacts at once.
- **Never ask about a term you have not shown.** Introduce it on the picture, in plain words, before any question uses it.
- **A guess, then the reveal**, is stronger than an explanation.
- **Every wrong move gets its own short reason.** After about three misses offer "Show me", and do not praise an answer you gave. It still counts as finished. In open play with no wrong answer, a hint about what to try next does the same job.
- **When the learner must calculate**, grade on a Check button, not live on every tap.
- **Several steps?** Show one at a time, and carry on by itself a few seconds after a success, with a way to skip the wait. Never move on by itself after a wrong answer or when they return to a finished step.
- **End with the idea in one sentence**, tied to what they did.
- 3D things can be turned by dragging, and have a floor and a shadow.

## 4. What the player needs

- **Files:** `/index.html`, `/styles.css`, `/script.js`, under 200 KB in total, counting pictures written into the files. No network: no web fonts or libraries. Pictures may also come from the creator's Alcheris media library (`references/tools.md`).
- **Height comes from the content**, except in a game that fills the panel (`big-games.md`). Never use `100vh`, `height: 100%` or any height taken from the frame. Size the picture from the width. Never use `overflow: auto` or `scroll`; the frame does not scroll.
- **It must fit a phone:** 320 px wide and at most about 530 px tall in its tallest state (longest feedback, all buttons showing). On desktop it is about 480 to 680 px wide: use the room for the picture, and cap the whole activity at about 720 px **wide**. A square picture that wide is already 720 px tall, so lower the cap, or use a wider `viewBox`, if the picture is taller than it is wide. Do not write `overflow: hidden` on the page: the player handles it, and the file opened by itself must be able to scroll.
- **The picture never jumps.** Put the words below it, with room for two or three lines, and write the longest message to fit. If one is longer, let the bottom grow instead of leaving an empty band all the time.
- **SVG with a `viewBox`** scales the picture. A 360-wide `viewBox` is drawn at 0.89 on a small phone (320 / 360), or about 0.82 with 12 px of page padding each side. Make text in it 14 or more, so that it stays above 11 px.
- **Light and dark:** the host sets `data-alcheris-theme` on `<html>` and gives `--color-background`, `--color-foreground`, `--color-muted-foreground`, `--color-border`, `--color-primary` and others. If the picture colours the whole page, as in `pan.html`, use your own fixed colours for page and text, and the activity looks the same in both. If the page stays plain, use background and foreground for page and text, with a fallback: `var(--color-background, #fff)`. Never mix the two: your own page colour with the host's text colour becomes unreadable in one of the themes. Never write `--radius: var(--radius, 8px)`: a variable that refers to itself is thrown away.
- **Touch:** targets of 44 px or more, drags followed on `window` (`drag()` in the kit does this). Things that slide along a range also work with the arrow keys. Things that are picked up and dropped somewhere also work with a tap, Enter or Space. Both have a name for screen readers.
- **Finish:** call `window.AlcherisArtifact?.complete({...})` when the learner is done, or guided lessons get stuck. Spell it exactly like that: the save check looks for `AlcherisArtifact.complete(` or `AlcherisArtifact?.complete(`, and rejects `complete?.(` and a renamed bridge.
- **Remember:** save progress when something is done or a drag ends, and restore it on opening without replaying animations or praise (`kit.js` has `load()` and `save()`).
- **Height reports:** call `reportHeight(rootElement)` from the kit once.
- Honour `prefers-reduced-motion`.

## 5. Look at it, then fix it

If you can run code, play it with `scripts/play.mjs`: real clicks, wrong moves too, at 320 and 640 px wide. Also check it **while things are moving**, when the words and the picture can disagree. Otherwise take screenshots of every step. If you cannot, work it out by hand as in `references/no-code.md`. Either way, answer these honestly and fix what fails:

1. With every word covered, could someone name the subject?
2. Is the picture the first thing you see, and is the thing to touch the second?
3. Does any label sit on a line, on another label, or outside its shape, at the longest value it can show?
4. Is any text under 11 px on a phone, or hard to read against what is behind it?
5. Do moving parts stay joined, stay on the ground, and stay inside the picture at both ends of their range?
6. Is there a box, line, label or sentence you could remove without losing anything? Remove it.
7. Would this look be wrong for a different subject? If it would suit any subject, go back to step 1.4.
8. Would the people it is for feel it was made for them? A nurse should not feel talked down to, and a child should not face a dashboard.

Then run `validate_artifact.py` if you can, save it with the calls in `references/upload-and-verify.md`, and read it back to check it was stored whole.
