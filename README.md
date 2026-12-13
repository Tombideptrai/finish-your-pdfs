# Alcheris Lesson Agent

**You weren't going to finish that PDF anyway.**

So hand it to your AI agent. With this skill, it turns the PDF, your notes or a video
transcript into an [Alcheris](https://alcheris.com) lesson you play through: games,
animated explainers and practice that checks your answers, on desktop and phone. Your
place is saved, so tomorrow you pick up where you stopped.

It works with Claude Code, Claude, ChatGPT, Codex and any MCP-compatible agent.

## Try a lesson first

Every lesson in these courses was built with this skill. Each course has a free
preview lesson you can open without an account.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://alcheris.com/course/4471e94b-c6fd-4bd0-a706-c281415c5931"><img src="docs/images/ielts.webp" alt="IELTS Writing Task 1 Foundation course cover"></a>
      <br><b><a href="https://alcheris.com/course/4471e94b-c6fd-4bd0-a706-c281415c5931">IELTS Writing Task 1</a></b>
      <br>Describe trend graphs, processes and maps.
    </td>
    <td width="50%" valign="top">
      <a href="https://alcheris.com/course/809e4572-4c88-4326-9af8-8d1151e7e326"><img src="docs/images/sat.webp" alt="SAT Math: Linear Models and Systems course cover"></a>
      <br><b><a href="https://alcheris.com/course/809e4572-4c88-4326-9af8-8d1151e7e326">SAT Math: Linear Models</a></b>
      <br>Turn word problems into lines you can read and solve.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://alcheris.com/course/6061507d-dc6f-4c27-9c7d-c89bb2c42a5a"><img src="docs/images/coding.webp" alt="Technical Foundations: Build Your Own X course cover"></a>
      <br><b><a href="https://alcheris.com/course/6061507d-dc6f-4c27-9c7d-c89bb2c42a5a">Build Your Own X</a></b>
      <br>Build your own Git and a search engine, and query real data with SQL in the browser.
    </td>
    <td width="50%" valign="top">
      <a href="https://alcheris.com/course/18518d22-cfe8-4b9a-85eb-1e5dc6c9bc82"><img src="docs/images/finance.webp" alt="Time Value of Money: Finance Foundations course cover"></a>
      <br><b><a href="https://alcheris.com/course/18518d22-cfe8-4b9a-85eb-1e5dc6c9bc82">Time Value of Money</a></b>
      <br>Why a dollar today beats a dollar later.
    </td>
  </tr>
</table>

## Get started

You need a free [Alcheris account](https://alcheris.com). Lessons you keep for
yourself are unlimited.

**1. Connect Alcheris to your agent.** The connector address is `https://alcheris.com/mcp`.
You sign in to Alcheris once, and no token is needed.

- **Claude or Claude Desktop:** Settings → Connectors → Add custom connector, then enter
  the address above.
- **Claude Code:**

  ```bash
  claude mcp add --transport http alcheris https://alcheris.com/mcp
  ```

  Then run `/mcp` in Claude Code to sign in.
- **ChatGPT (Developer mode), Cursor, VS Code:** add the same address as a remote MCP
  server.

**2. Add the skill.** It teaches your agent how to build a good lesson.

```bash
git clone https://github.com/Tombideptrai/finish-your-pdfs.git
# Claude Code
cp -R finish-your-pdfs/skills/* ~/.claude/skills/
# Codex
cp -R finish-your-pdfs/skills/* ~/.codex/skills/
```

In Claude.ai, zip the `skills/alcheris-lesson-agent` folder and upload it as a custom
skill instead. Full setup, including Windows: [docs/install.md](docs/install.md).

No account yet? Skip step 1. In Claude Code or Codex the skill publishes a 7-day lesson
link anyone can play, plus a private claim link: sign up free there to keep it.

**3. Ask for a lesson.**

```text
Turn this PDF into an Alcheris lesson I can practise with.
```

More prompts: [examples/prompts.md](examples/prompts.md).

## What a lesson built with it includes

- **It covers the whole source.** Every point in your material ends up in the lesson,
  not just the introduction.
- **You try things before you're told.** Concept pages open with something to drag,
  slide or play with, and the explanation comes after.
- **There's a game in every lesson,** plus animated diagrams instead of walls of text.
- **You produce something.** Practice ends with you writing, solving or coding, not
  only picking answers. Model answers appear after you try.
- **Real code runs in the browser.** Python, JavaScript and SQL exercises run on your
  device, with step-by-step checks.
- **It works on a phone.** Lessons fold into short mobile steps automatically.

## What's in this repo

| Folder | What it is |
| --- | --- |
| [`skills/alcheris-lesson-agent`](skills/alcheris-lesson-agent) | The lesson-building skill: rules, block contracts and a validator. |
| [`skills/alcheris-artifact-builder`](skills/alcheris-artifact-builder) | Builds the interactive pieces inside lessons: games, simulations and animations. |
| [`examples`](examples) | Prompts and a worked before/after lesson. |
| [`docs`](docs) | Install guide and maintainer notes. |

This repo is the source of truth for the skill. The Alcheris app and its built-in agent
use the same rules. Maintainers, see [docs/maintainers.md](docs/maintainers.md).

## License

[PolyForm Shield 1.0.0](LICENSE). Use it for anything, including building and selling
your own courses. The one thing it rules out is using it to build a product that
competes with Alcheris. Versions published before this change remain under MIT.
