# Notes For Maintainers

## How the skill is built

The skill helps an AI agent turn source material into an Alcheris lesson that is:

- learner-facing, not a teacher lesson plan,
- structured as a self-study experience,
- built with the right Alcheris blocks and full-panel modes,
- interactive by default: it reaches for the alive blocks (animated graphs, staged
  illustrations, before/after sliders) instead of static text and images when the
  content has movement, parameters, or a process,
- designed for the mobile path: lessons collapse cleanly into mobile learning beats,
- checked for empty or weak blocks, and verified through the learner/player route,
- safe to revise: edits to a creator's lesson go into a copy, and restructures use the
  connector's `move_block`, `reorder_blocks`, and `save_lesson_structure` tools instead of
  delete-and-re-add, so formatting and block ids survive.

Artifact blocks (sandboxed HTML/CSS/JS learning objects) are built with the sibling skill
`skills/alcheris-artifact-builder`. The lesson-agent skill decides whether a lesson needs
one; the artifact builder covers sizing, phones, validation, and upload.

The full rules (persona, page format, the Hook -> Realize -> Understand -> Apply -> Reflect
spine, and the required checks) live in `skills/alcheris-lesson-agent/SKILL.md`.

`skills/alcheris-lesson-agent/data/block-contracts.json` is the machine-readable source
of truth for interactive-block schemas, mobile behavior, and beats. The human references
and the Alcheris in-app agent's system prompt both derive from it, so the public skill
and the app never drift. See `references/alcheris-interactive-blocks.md` and
`references/alcheris-learning-beats.md`.

## Repository layout

```text
.
|-- README.md
|-- docs/
|   |-- images/            (course covers for the README gallery)
|   |-- env.example
|   |-- install.md
|   |-- maintainers.md
|   |-- mcp-config.example.json
|   `-- release-checklist.md
|-- examples/
|   |-- prompts.md
|   `-- trend-graph-lesson-done-right.md
`-- skills/
    |-- alcheris-lesson-agent/
    |   |-- SKILL.md
    |   |-- agents/openai.yaml
    |   |-- data/block-contracts.json
    |   |-- references/
    |   `-- scripts/validate_alcheris_lesson.py
    `-- alcheris-artifact-builder/
        |-- SKILL.md
        |-- assets/ (kit: behaviour only, scene: a finished drawing, render: 3D picture maker)
        |-- references/ (look, no-code, big-games, tools, 3d-pictures, contract, frame-and-sizing, upload-and-verify)
        `-- scripts/ (build, play, validate_artifact, shoot_scenes, frame_check)
```

## Validation

Validate the skill folder:

```bash
python /path/to/skill-creator/scripts/quick_validate.py ./skills/alcheris-lesson-agent
```

Validate a saved Alcheris lesson (checks block contracts, interactive-block schemas, and
mobile-beat structure):

```bash
ALCHERIS_EMAIL=your-login-or-email \
ALCHERIS_PASSWORD=your-password \
python ./skills/alcheris-lesson-agent/scripts/validate_alcheris_lesson.py <lesson-id>
```

Windows PowerShell:

```powershell
$env:ALCHERIS_EMAIL="your-login-or-email"
$env:ALCHERIS_PASSWORD="your-password"
python .\skills\alcheris-lesson-agent\scripts\validate_alcheris_lesson.py <lesson-id>
```

Never commit real credentials.

## Using this as the source of truth

The Alcheris app vendors this skill (including `data/block-contracts.json`) into its own
repo with a sync script, and its in-app agent builds part of its system prompt from that
data. When you change the skill here, re-run the app's `tools/sync_skill.py` so the app
and this public skill stay in sync.

## House rules

- Keep `SKILL.md` concise. Put detailed contracts and design patterns in `references/`.
- Keep `data/block-contracts.json` authoritative; update it and the references together.
- Do not put credentials in examples.
- Keep MCP setup documentation at repo level, not inside the skill folder.
- When a demo course goes public, add it to the README gallery (cover in `docs/images/`).
- Run the checklist in [release-checklist.md](release-checklist.md) before publishing.
