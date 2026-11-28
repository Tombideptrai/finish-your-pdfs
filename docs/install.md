# Installation Guide

This guide assumes:

- You have an Alcheris account (free at https://alcheris.com).
- You have an MCP-compatible agent environment such as Codex, Claude Desktop, Claude Code, or another MCP client.

## 1. Install The Skill

Copy the skill folder into your Codex skills directory.

Windows PowerShell:

```powershell
$SkillHome = "$env:USERPROFILE\.codex\skills"
New-Item -ItemType Directory -Force -Path $SkillHome
Copy-Item -Recurse -Force ".\skills\alcheris-lesson-agent" $SkillHome
```

macOS/Linux:

```bash
mkdir -p ~/.codex/skills
cp -R ./skills/alcheris-lesson-agent ~/.codex/skills/
```

Restart Codex if your environment does not hot-reload skills.

## 2. Connect Alcheris (hosted connector, recommended)

The hosted connector lives at `https://alcheris.com/mcp`. You sign in to Alcheris once
through your browser, and no token or password is stored in your agent.

- **Claude or Claude Desktop:** Settings → Connectors → Add custom connector, enter
  `https://alcheris.com/mcp`, click **Connect**, sign in and approve.
- **Claude Code:**

  ```bash
  claude mcp add --transport http alcheris https://alcheris.com/mcp
  ```

  Then run `/mcp` in Claude Code to sign in.
- **ChatGPT (Developer mode), Cursor, VS Code:** add the same address as a remote MCP
  server.

You can disconnect anytime in Alcheris under **Settings → Connected apps**.

For Claude Code, copy the skill into `~/.claude/skills/` instead of the Codex folder in
step 1.

## 3. Local MCP server (development only)

Use this only when you work on a local Alcheris backend. From an Alcheris app checkout
that contains `mcp-server/`:

```bash
cd path/to/lesson-maker/mcp-server
pip install -e .
```

Then configure your client with placeholder values you replace locally. Do not commit
real values.

```json
{
  "mcpServers": {
    "alcheris": {
      "command": "alcheris-mcp",
      "env": {
        "ALCHERIS_URL": "http://localhost:8000",
        "ALCHERIS_EMAIL": "your-login-or-email",
        "ALCHERIS_PASSWORD": "your-password"
      }
    }
  }
}
```

A copy is provided at [mcp-config.example.json](mcp-config.example.json).

## 4. Test The Connection

Ask your agent:

```text
Use the Alcheris MCP to list my lessons.
```

Then ask:

```text
Use $alcheris-lesson-agent to audit one existing lesson and report empty blocks, weak block choices, and panel-mode issues.
```

## 5. Create A Lesson

Example:

```text
Use $alcheris-lesson-agent and the Alcheris MCP to create a self-study lesson from these notes. Preserve all important concepts, choose the right block types, use full-panel modes where appropriate, and validate the saved lesson before you finish.
```

## Troubleshooting

- If the hosted connector cannot sign in, disconnect it in Alcheris under **Settings → Connected apps** and connect again. For the local server, check `ALCHERIS_URL`, `ALCHERIS_EMAIL`, and `ALCHERIS_PASSWORD`. Some Alcheris deployments accept a username as the `ALCHERIS_EMAIL` value.
- If the skill does not trigger, confirm `skills/alcheris-lesson-agent/SKILL.md` exists under your Codex or Claude Code skills directory.
- If lessons save but render badly, open `/learn/<lesson-id>` and run `scripts/validate_alcheris_lesson.py`.
- If a full-panel page looks wrong, make sure `rightPanelMode` matches the right-panel block type.
