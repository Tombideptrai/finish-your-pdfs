# Coding Exercises

Every `code-practice` page is stepped. A finished program with blanks and a wall of boxes was rejected as "not step by step".

- **One program, built in 3-6 steps.** Each step brings one new idea, adds 1-3 lines, and prints something new. The starter is nearly empty (imports and given data only): the learner writes every line, there are no `____` blanks.
- **Write the finished program once with step markers, then run `scripts/stepify.py`.** Mark each step with `# step: Title`, then `# say: ...` (the instruction, one or two short sentences, `code` in backticks is fine here because the strip renders it) and optionally `# hint: ...`. Add a `# wrong: code lacks GROUP BY => Without it you get one row for the whole shop.` line for each of the 2-4 likeliest mistakes (`<result|code|error> <has|lacks|matches> <text> => <message>`): the learner reads the first one that fits, so a wrong run explains itself. `python scripts/stepify.py solution.py > steps.json` runs each step's program, records the output that step adds as its check, and emits `steps` plus `starterFiles`. Put `steps` on the block's content and `starterFiles` into `curriculum[0].files`. Never hand-write a step's expected output. (Creators do the same in the editor: Steps section -> Build steps.)
- **The player does the rest:** a step strip above the editor shows the current step, ticks each step whose output appears when the learner presses Run, opens the next step by itself, and offers the step's hint and a "Show solution" diff. Do not add a hint ladder, a "Python you'll need" box, a line-by-line table or a how-to-work callout on stepped pages; the steps and their hints replace them.
- **Left column: one short concept block** (about 80 words, or a small table) plus the lesson's analogy callout if it has one (e.g. "In the warehouse: ..."). Teach the idea; the steps teach the code.
- Use `tests` only for an extra final check (e.g. "matches real git"); a stepped block passes when its last step passes.
- If the audience may never have written the language, add a short stepped warm-up exercise first (print, variables, a function) before the first real exercise.
- Fallback for blocks that cannot be stepped (a single expression, or a check that needs stdin per test case): a fill-the-blank starter with 2-4 `____` blanks, a plain-words comment on each, and an untouched starter that fails.

## Less help each time

- Early exercises give small steps and hints. Later ones use fewer, larger steps.
- End with one exercise on new data where the learner writes the whole program from an empty editor.
- Bring back something from an earlier page in each later exercise.

## Check the messages

Before saving, run the right answer and each likely wrong answer. The right answer must never trigger a `# wrong:` message, and each wrong one must show the message meant for it.
