# Alcheris Page Stages (Guided Flow)

Alcheris is a self-study product. Every page plays as a series of **stages**, on desktop
and on phones alike:

```text
stage = explanation (left-panel blocks)  ->  exercise (right-panel blocks)
```

- **Desktop:** the left panel shows the current stage's explanation, the right panel only
  that stage's exercise. A visible Continue bar under the content names the next step
  ("Continue", "Practice on the right", "Back to the lesson", "Next page"). Earlier stages
  fold to one line each. Learners can choose "Show whole page" to unfold everything.
- **Phone:** each stage is two screens: the explanation as one scrolling screen, then the
  exercise. The bottom bar reads "Practice", then "Continue". Dots show the stage.

On a `single` page, the exercise is the activity that closes the stage. A block's panel
decides which part it belongs to; a stage only records which blocks it holds.

A stage's explanation always appears **in one piece**, never block by block (desktop,
Studio and phone alike). The learner gets one Continue per part: the explanation, then
its exercise. Pacing therefore comes from the stages, not from the blocks: a long
explanation lands as one wall. Keep each explanation short and break long teaching into
several stages (see "Stage size" below).

**Answer-gate contract.** In guided flow, `quiz`, `cloze`, `sequence`, `essay`,
`custom_activity`, `artifact`, `interaction`, and `branching_scenario` blocks HARD-BLOCK
progression until the learner completes or engages with them (blocks whose mobile behavior
is `desktop_required` are exempt). A quiz/cloze/sequence/essay/custom_activity/branching_scenario is practice;
an `interaction` block is usually exploratory teaching, but it still counts as a gated
engagement step because the learner must touch/manipulate it to continue. Every gated
block must be completable end-to-end (quiz with a valid answer, cloze with bracketed
answers + wordBank, >=2 real sequence items, essay with prompt, custom_activity with a
working submit step, artifact that calls `AlcherisArtifact.submit`/`complete`, interaction
that is resolvable/engageable, branching_scenario with a valid start node, no broken `nextNodeId` links, and every path reaching an ending). A gated block that
cannot be completed silently traps the learner. Prefer non-gated equivalents
(text/callout/image/illustration/chart) for decorative blocks not meant to be completed.

**Empty text blocks are silently filtered** in the player (`text | paragraph | h1-h6 |
quote | code` with no content). An empty block leaves no visible hole to catch during
editor preview, so do not ship placeholder-only text/heading blocks assuming they'll be
visible - they won't.

**Fork-friendly authoring (student notebooks).** Students can save any block into their
personal notebook. The notebook stores a **frozen snapshot** of the block at fork time,
so a student's saved copy stays valid even after the teacher edits the lesson. Author
every block to be MEANINGFUL WHEN DETACHED from the surrounding page: a callout carries
its own rule, a worked example carries problem + solution, a flashcard teaches without
the lesson context, an interaction includes title + observation prompt inside the
widget. Blocks that only make sense next to their
neighbours become unusable notebook items.

## How stages are built automatically

With nothing set, the app builds stages itself (`buildPageStages(page)`):

1. **Split page, one right-panel exercise:** one stage. Every left block is the
   explanation, then the exercise. (Most practice pages: 108 of 136 in our math and
   finance lessons.)
2. **Split page, 2-3 right exercises:** the left explanation with the first exercise,
   then each further exercise as its own stage. Instructions above an activity on the
   right ride along with it.
3. **Single page:** a stage runs up to and including each activity. Blocks after the last
   activity form a closing stage with no exercise. A reading-only page is one stage.
4. **Left-panel warm-ups stay in the explanation.** A warm-up artifact on the left plays
   before the exercise. Do not repeat the right-panel exercise as a left warm-up: the
   learner then does the same widget twice. Make the warm-up a different, smaller step,
   or drop it.

## Stage-friendly authoring rules

- **Explanation pages are single, practice pages are split** (as before). One split page
  with one exercise needs no stage setup.
- **Order within a panel matters.** Setup before model before practice, top to bottom.
- **Several exercises on one page:** put them in the order learners should do them. Each
  becomes its own stage after the explanation.
- **True back-and-forth pages** (video 1 -> practice 1 -> video 2 -> practice 2, or
  explain A -> try A -> explain B -> try B) are the only pages that need custom stages.
  Prefer splitting them into two pages; set custom stages when they belong on one page.
- **Keep supporting media next to what it explains** (image/callout beside its text).

## Stage size (the explanation arrives whole)

- **One idea per stage.** An explanation holds about 1 heading, up to 3 short blocks and
  1 visual, roughly 30 to 70 words of running text. More than about 5 left blocks or 120
  words in one stage reads as a wall: split it.
- **Split long teaching with a check, not with more text.** idea A -> quick check A ->
  idea B -> check B. Either make it two pages, or one split page with two right
  exercises in the same order (each extra exercise becomes its own stage). On a single
  page, a small activity (quiz, sequence, artifact) after each idea breaks the stages.
- **Pages end with something to do, or end short.** Intro pages have no graded questions (see
  the intro rule in SKILL.md): a visual hook plus about 3 short blocks, or a hands-on
  visual to try. Wrap-up pages close with a retrieval task (order the routine, recall
  the rules) before the recap, not a reading-only recap. Any other reading-only stage
  stays short (about 3 blocks).
- **Lists of rules, tools or types become one visual or a table**, not 3-5 stacked
  text blocks: the learner sees the whole set at once anyway.
- **A long model or worked example goes in an accordion** ("Show the model essay") or
  after the attempt, so the stage does not open on a page of prose.
- **Each later exercise stands on its own.** When an exercise plays as its own stage,
  its first line says what to do and which idea it practises.

## Mobile behavior by block type

`getMobileBehavior(block)` decides how each block behaves on a phone. Defaults:

| Behavior | Blocks | Meaning |
| --- | --- | --- |
| `full` (mobile-native) | text/headings/quote/callout/accordion, image, video, gallery (both `carousel` and `threads`), quiz, cloze, sequence, flashcard, checkpoint, `branching_scenario`, `chart`, table, `interaction` (graph/distribution/equation), responsive `artifact`, inline coding, small essay | Works fully on mobile |
| `viewer` | `canvas`, `mindmap`, `comparison`, `illustration`, pdf | Read/watch only on phone |
| `desktop_recommended` | `data-lab`, `embed`, immersive `coding`, complex `artifact`, essay > 600 words | Usable but better on desktop |

Override per block with `content.mobileBehavior` set to a string (`full | viewer | simplified |
desktop_recommended | desktop_required`). Exceptions: `artifact` uses
`content.mobileBehavior.mode` (where `simplified` is treated as `viewer`), and
`custom_activity` uses `content.mobilePlayer.mode`.

**This intersects with the interactive-first rule.** For interactivity that must work on
mobile, prefer `interaction` widgets - they are `full`. Treat `canvas`, `illustration`,
`comparison`, and `mindmap` as watch-only on phones: still great, but do not make phone
lesson completion depend on manipulating them. If a block is genuinely desktop-only,
mark it `desktop_required` on purpose rather than shipping a cramped fake.

`artifact` blocks follow `content.mobileBehavior.mode`. Use `full` only when the artifact
is responsive and touch-friendly, `viewer` when it is read/watch only, and
`desktop_required` when the learning action truly cannot be completed on a phone.

## Setting stages by hand (back-and-forth pages only)

Use the MCP tool `set_page_stages(lesson_id, page_index, stages)`; creators use the
**Stages** button beside the Single / Split switch in the editor.

```json
[
  { "label": "Watch part 1", "block_ids": ["video-1", "quiz-1"] },
  { "label": "Watch part 2", "block_ids": ["video-2", "quiz-2"] }
]
```

- Stages are listed in play order. Each block id appears in at most one stage. The tool
  puts both panels in stage order so the editor canvas matches.
- A block left out joins the stage of the block above it. A stage may have no exercise
  (learners read and continue) or no explanation.
- `stages: []` returns the page to automatic stages.
- Stored as `page.mobileBeatsOverride = [{label, blockIds}]` (an older field name; no
  other shape is read).
- Do not set stages on pages that automatic stages already play well.

## Stage verification (add to preflight)

- Walk each page stage by stage. Does each exercise come right after the explanation it
  practises?
- Is any stage's explanation longer than about 5 blocks or 120 words? Split it with a
  check. Does any page end without an activity?
- Does a left warm-up repeat the right exercise? Replace or remove it.
- Is the page back-and-forth? Split it into two pages, or set custom stages.
- Are `viewer` / `desktop_recommended` blocks acceptable as-is on a phone, or should a
  mobile-native alternative (often an `interaction` widget) be used?
