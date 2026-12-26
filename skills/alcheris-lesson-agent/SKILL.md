---
name: alcheris-lesson-agent
description: Build, edit, audit, and repair interactive self-study lessons in Alcheris through the Alcheris MCP or backend API for any subject area. Use when Codex is asked to create or improve Alcheris lessons, use the lesson-maker app, work with the alcheris-mcp server, convert source material into learner-facing Alcheris pages/blocks, choose block/layout/full-panel modes, revise or restructure an existing lesson (move, reorder, re-layout blocks without losing formatting), add media/practice/workspaces/custom_activity/artifact/branching_scenario blocks, add interactive/animated blocks (interaction graph/distribution/equation widgets, artifact HTML/CSS/JS sandboxes, illustration, comparison, canvas, mindmap) instead of static equivalents, design lessons for the guided-flow (mobile + desktop) path, verify lesson quality, fix empty or weak blocks, generate safe custom activity or artifact definitions, reuse teacher assets, respect sequential-order courses, or prepare an installable workflow for Alcheris lesson generation.
---

# Alcheris Lesson Agent

## Core rule

Build self-study lessons that leave a learner able to do something alone that they could not do before. Not a teacher's plan, and not a content dump. Every lesson shows the idea, lets the learner use it, explains their mistakes, and is checked in the player before you call it done.

When rules compete, this order wins: correct content, then a lesson that can be finished, then practice and mistakes, then looks.

## 1. Before you write anything

**Agree the job in one message.** Ask only for what you cannot infer, all at once:

- where it goes (local, production, export file), which account and course, and draft or proposal only;
- whether existing content is kept, replaced or ignored;
- the **persona** (voice). If the user gave a signal ("for nervous beginners", "like Dante"), state the voice you inferred and carry on. Never default to a generic voice silently;
- the page plan, with each visual's format (still, artifact or video) and a one-line reason.

An exact, narrow edit to a named lesson needs none of this: read the target and do it. "Save this rule" means save the rule, not edit a lesson. Never publish, delete or overwrite a whole lesson without clear intent.

**Large courses** (book-length, exam-prep, hundreds of exercises): agree the architecture, build one exemplar lesson, get it approved, then work in batches. "Make a course" is not permission to bulk-create. If the scope will not fit at full quality, deliver the finished stage and say what remains. Never fill volume with placeholders ("Sentence 1"), generic stems, or clones with changed numbering.

**Revising a teacher's lesson:**

- Work on a private, unpublished copy unless told to edit the original. The connector cannot duplicate, so ask the user to use "Duplicate lesson" and share the id. Tell them both ids.
- Ids change in a copy, including ids inside quizzes. Re-read it and match blocks by page, panel, position and content.
- Keep good existing work; add what is missing. Re-read the original before the copy replaces it, and report any drift.
- Move blocks with the restructure tools. Deleting and re-adding loses formatting, learner answers and analytics.

**In a course,** check `linear_progression` and `unlock_requirements`: one activity that cannot be finished locks every later lesson. Reuse files from the teacher's asset library (`list_assets`).

## 2. Plan the lesson

1. **Write the finish line first:** what the learner will do alone at the end, on cases they have not seen. Every page must help them reach it.
2. **List every idea in the source** before grouping them into pages. Skip nothing: examples, exceptions, setup terms and special cases count. Detailed sections stay detailed.
3. **List the 2-4 likeliest mistakes for each skill.** These drive the wrong options, the clues and the examples. Take them from the source, the creator or the subject itself. Do not invent silly ones.
4. **Give each skill its own small page.** Rich material needs many pages; do not squeeze it into six. Source topics that learners study separately become separate lessons, unless asked otherwise.
5. **Choose the visuals and the game now**, not afterwards.

The lesson moves through **hook, notice, understand, apply, reflect**:

- **Hook:** the first page opens with a picture, loop or short clip that tells its own small story, then two short lines and what they will be able to do. One ungraded guess or puzzle is welcome. No graded questions unless a diagnostic was asked for. It stands alone: never mention another lesson's game, joke or example.
- **Notice:** the learner touches the idea before it is named.
- **Understand:** the rule, why it exists, a worked example, and a case where it does not apply.
- **Apply:** the practice in section 3.
- **Reflect:** a recall task first, then a short close: the one big idea and a next step.

Page titles read like steps in a lesson.

## 3. Practice, mistakes and trust

This is where a lesson earns its place over a plain page. Do not trade it for decoration.

### Less help each time

| Step | The learner... | Help on screen |
|---|---|---|
| 1. Guided | completes part of a worked case | Model and hints |
| 2. Constrained | does the whole thing on a new case | Hints on request |
| 3. Alone | does it on another new case | None until they try |
| 4. Transfer | handles unseen cases without being told which method to use | None |

- Every main skill reaches step 3. The lesson ends on step 4 with at least two unseen cases. One is a decision, or a message to a real person.
- **At least three different cases per main skill.** Change the situation, not only the numbers. Small supporting ideas need one check.
- **Offer another go.** For anything calculated or decided, give an optional round with fresh cases. In an artifact, draw them from a tested set or compute the answer from the inputs, and check the extreme values. Otherwise write extra questions.
- **Bring earlier skills back** once or twice in later pages, mixed with the new one.
- **Produce, not only recognise.** The learner writes, builds, solves, codes or decides something real. Give them the words, syntax, formulas or checklist they need first.
- **Let learners calculate.** Where they must work out a number, the answer box accepts a sum (`2.16*1.04`), or the page has a calculator.
- Vary the type to suit the skill: ordering, gaps, short answers, writing, decisions. No two pages repeat the same exercise or the same mix.

### Every likely mistake gets an answer

- A useful reply names the slip, says why it is wrong, and gives the next move: "You multiplied by 5%. That gives the growth, not the new price. Add it to the $40." Never only "Try again".
- Each wrong option is a mistake a real learner would make. If you cannot say who would pick it, replace it.
- **Multiple choice** gives a second try in practice quizzes. Write `optionReplies`, one per option in the same order, with `""` for the right one. The learner sees the reply after a first wrong pick, so name the slip and the next move but never give the answer away. The `explanation` comes at the end and says why the right answer is right. Two-option questions and exam mode never show replies, so cover the mistake in the `explanation` there.
- **Code** steps carry `# wrong:` lines. **Artifacts** give each wrong move its own clue, and "Show me" after about three misses.
- **Open writing** uses an essay with `modelAnswer` and a `selfCheck` list. Never use `short_answer` for it: that type needs an exact match.

### When to trust the answer

Wherever the learner gets a result or follows a rule, teach briefly:

- what must be true for it to work, and one case where it breaks;
- how much the answer moves if an input is a bit wrong, when it depends on guesses;
- a quick way to check whether the answer is sensible.

Then ask one question where the right answer is "this does not fit" or "I can't tell from this".

### Model answers

Worked examples on **other** cases are visible before practice. The answer to the exact task appears only after the learner tries.

## 4. Write it

- **One voice throughout,** including clues and wrong-answer replies. Voice changes the sound, never the depth. Mistakes get a warm nudge, not a put-down.
- **Speak to the learner.** Never "your notes say" or "the source says". No TODOs or notes to the teacher: ask those in chat.
- **Short text.** About 30-70 words of teaching per page, one or two lines beside each visual. Derivations, proofs and long workings go in accordions. The rule, the reason and a worked example stay visible. Shorten by cutting words, never steps.
- **Interact first, then explain.** Open concept pages with something to try at the top of the LEFT panel, with no question or definition in front of it. The text then names the idea, but never gives away a result the learner is about to find. Do not repeat it as the first scene of the practice.
- **Teach before you test.** A new term gets its own clear moment, a card or a visual, before any question uses it, including questions on earlier pages. Test it on a new example.
- **Bold** key terms; callouts for the core rule or trap; bullets for three or more parallel points.
- Formulas are LaTeX: `$...$` inline, `$$...$$` on its own line.
- **Original material only.** Invent data, places, prompts and model texts. Never copy exam papers, published charts or textbook images. Real facts must be correct.

For grammar, vocabulary, writing, speaking or exam English, read `references/alcheris-language-lessons.md`.

## 5. Lay out the pages

- **Practice on the page means `split`.** Left: source, explanation, examples, things to explore. Right: things to answer, build, write or decide. Neither side is empty.
- **No practice means `single`:** intro, reflection, reference. A short recall task on the closing page may stay `single`.
- Keep any chart, text or image the practice needs visible on the left, and add it to the question or card too when that helps.
- `interaction` widgets are usually exploration, so they go left. An `artifact` goes wherever its purpose fits. `illustration` goes right, alone, in `illustration` mode.
- Right-panel modes: `standard` for mixed blocks; `essay`, `exam` (one set of questions), `code-practice`, `ui-project`, `data-lab`, `illustration` and `artifact` for one main workspace, with support on the left.

**Pages play in stages:** the explanation arrives whole, then its exercise. Keep one idea per stage, at most about 3 short blocks and 1 visual, under 120 words. Split longer teaching into idea, check, idea, check. Use `set_page_stages` only for true back-and-forth pages.

**Everything that holds the learner must be finishable.** `quiz`, `cloze`, `sequence`, `essay`, `custom_activity`, `artifact`, `interaction` and `branching_scenario` all block progress until done. What each one needs in order to finish is in `references/alcheris-learning-beats.md`. Empty text blocks vanish in the player without a warning. Use a `checkpoint` when a page should stop until the learner reveals or confirms something.

**Optional practice:** extra rounds, bonus drills and replays get `"optional": true`. Core production, model-answer checks and the main game stay required, and no page has only optional practice.

**Phones:** `canvas`, `mindmap`, `comparison` and `illustration` are watch-only there. Never make finishing depend on them. Mark a block `desktop_required` only when it truly cannot work on a phone.

**Blocks stand alone.** Learners save single blocks to a notebook, so a callout carries its rule and an example carries its solution.

## 6. Choose blocks and visuals

Use the simplest thing that teaches the point: a native block first, then a reused artifact, then a new one.

| The idea | Use |
|---|---|
| Parts, categories, a rule with examples | Labelled still diagram |
| Data over time | `interaction` graph |
| Spread, or a formula with parameters | `interaction` distribution or equation |
| A process or change to watch | `illustration` scenes |
| Before and after | `comparison` |
| Three or more examples side by side | `gallery` |
| A decision with consequences | `branching_scenario` |
| Something to transform, predict or build | `artifact` |
| A 3D object | Artifact the learner can spin, never only an image |
| Pronunciation, tone, a talked-through example | Video under 30 seconds, key words on screen, practice after it |

- **Show, don't describe.** A structure, decision, sequence or comparison is a picture with a line of text, not a paragraph.
- **One game per lesson,** normally the practice for the central skill. The learner acts on the thing itself, knows what to do in about 3 seconds, gets a clue for each wrong move, and ends with something reusable. Picking a word for a gap is not a game.
- **Artifacts** move, use direct handling (drag, slide, guess on the picture), and draw things so they are recognised at a glance. Build and check them with the `alcheris-artifact-builder` skill, never from this file alone. Never use a `<form>` or a submit button: the player blocks form submits, so the button does nothing. Use a normal button with a click handler, and support Enter.
- **Build few, build well.** Plan about three new artifacts for a normal lesson: usually the game and the one or two ideas nothing else can show. Look in `list_artifacts` first, and reuse one engine with different content. Go over three only when the subject needs it, and say so in the plan.
- In motion-heavy subjects, mix in short voiced clips after the learner has explored.

Block details:

- **Quiz:** about two questions per block. Spread correct answers across positions, never mostly A. Mix question types.
- **Cloze:** `[rose/climbed]` accepts alternatives; always add a `wordBank` with a few distractors.
- **Sequence:** two or more real sentences or steps, never labels.
- **Flashcards:** real terms and recall prompts, with images where they help. Long word lists become grouped decks or accordions plus a task that uses them, not one big table.
- **Sequence, cloze and flashcards** need a title and instructions.
- **Essay:** a prompt and `maxWords`; no minimum. Name buttons exactly as the player does: this one is **Save version**.
- **Images:** use `image_search`, the asset library, or make one. Never leave a placeholder.

Code lessons: read `references/alcheris-coding-exercises.md`. Real tools and step-by-step reasoning: read `references/alcheris-teaching-depth-and-tool-practice.md`.

## 7. Save it

Exact signatures and content shapes are in `references/alcheris-lesson-contracts.md`.

- **Look:** `whoami`, `list_lessons`, `get_lesson`, `get_block_content`, `get_lesson_quality`, `get_lesson_analytics`.
- **Create and edit:** `create_lesson`, `add_page`, `add_block`, `add_artifact_block`, `update_lesson`, `update_page`, `update_block`.
- **Restructure:** `move_block`, `reorder_blocks`, `save_lesson_structure`.
- **Media:** `image_search`, `video_search`, `youtube_search`, `upload_asset`, `list_assets`, `list_artifacts`, `save_artifact`, `duplicate_artifact`. Hosted uploads stop at about 2.5 MB; larger files go through `/teacher/assets`.
- **Delete** only with clear intent.

Rules:

- Prepare the whole lesson first. Save the pages and native blocks with **one** `save_lesson_structure` call: it saves everything or nothing.
- For an artifact used more than once, `save_artifact` once, `add_artifact_block` for each place, then set each version with `update_block`. If that is refused over `embedHeight`, send `"embedHeight": null` with it. Adding one can change the page's mode or block order, so read the lesson back and put both right.
- Use `raw: true` for content that is already built, or formatting can be lost.
- Send edits to one lesson one at a time. On `edit_conflict`, read again and reapply. On `block_contract_invalid`, fix the named block: nothing was saved.
- You cannot publish. The creator presses Publish.
- After an edit, send the `preview_url` for that page.
- If a tool named here is missing, ask the user to reconnect the Alcheris connector.

**No connector, but you can run commands?** Write the lesson as one JSON file and run `python scripts/publish_trial.py lesson.json`. Give the user both links: the **play link** (anyone, 7 days) and the private **claim link** (keeps it in their account). Trials cannot use Studio labs, database-graded code or network access.

## 8. Test it as a learner

**Play the whole lesson**, at computer and phone size, using only what the page has taught so far. The creator preview skips practice by default, so turn practice on. Continue through every stage before deciding a block is missing. Use someone who has not seen the plan if you can, such as a fresh agent.

- In every activity, make the likely mistakes from your plan. Does the reply explain that mistake? Can you recover?
- Check that two different mistakes never lead to the same wrong number, or the learner gets the wrong clue.
- Look at screenshots too. Text checks miss cut-off labels and symbols that are hard to read.
- Reload the page halfway through an activity. The step and the answers must still be there.
- Then answer correctly and reach the end. Note anywhere you had to guess what to do.
- Try the final task without looking back. If a page was needed and missing, add it.

Fix what you find, then check:

**Teaching**
- [ ] Every source idea is there, and nothing is tested before it is taught.
- [ ] Main skills have three different cases, and help fades until the learner works alone.
- [ ] The lesson ends in at least two unseen cases, and an earlier skill comes back.
- [ ] Every likely mistake has its own explanation.
- [ ] Limits are taught wherever there is a method or a result.
- [ ] Exact model answers come after the attempt.
- [ ] Facts, sums and answer keys were checked, not assumed.

**Experience**
- [ ] The first page has a picture and a reason to care. One voice throughout.
- [ ] Concept pages open with something to do; text is short; visuals carry the shape.
- [ ] One real game. Each visual's format was agreed.
- [ ] No page repeats another's exercise.

**Working**
- [ ] Every activity can be finished. No empty panel, block, question, card or image.
- [ ] Correct answers are spread across positions; every cloze has a `wordBank`.
- [ ] Every artifact passes its validator and finishes; every video plays with sound.
- [ ] Saved content was read back from `pages[].blocks` (split by `block.panel`): ids, layouts and modes match the plan.
- [ ] No author notes, placeholders or copied material.

`get_lesson_quality` checks structure, not teaching. 100 does not mean the lesson is good. With backend access, also run `scripts/validate_alcheris_lesson.py`.

**Tell the user** what you built, what you tested, and what you could not test.

## References

Open the one you need, when you need it.

| File (in `references/`) | Read it |
|---|---|
| `alcheris-lesson-contracts.md` | Before creating or changing blocks |
| `alcheris-block-inventory.md` | When choosing blocks and modes |
| `alcheris-interactive-blocks.md` | For interaction, illustration, comparison, canvas or mindmap |
| `alcheris-learning-beats.md` | When a page has several activities, or for phone behaviour |
| `alcheris-teacher-personas.md` | Before writing learner text |
| `alcheris-explainer-media.md` | Before making diagrams or clips |
| `alcheris-teaching-depth-and-tool-practice.md` | For reasoning, procedures and real tools |
| `alcheris-coding-exercises.md` | For any code page |
| `alcheris-language-lessons.md` | For any language or exam-English lesson |

`data/block-contracts.json` is the machine-readable source for block schemas.
