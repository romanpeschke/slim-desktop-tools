# slim-desktop-tools

**Saves thousands of tokens in every Claude Code desktop session (about 15k measured, more with v0.3), without turning anything off.**

The Claude desktop app loads the full definitions of several built-in tools (the browser pane, artifacts, inline charts, Docs, and a few session and terminal helpers) into every Code session, even sessions that never use them. So does Claude Code itself, for a few rarely used tools of its own such as Workflow. This mod moves those tools behind ToolSearch, the same on-demand loading Claude Code already uses for MCP connectors. The tools still work: Claude loads them the first time a session needs them.

## Before and after

Measured with `/context` in a fresh desktop session (Claude Code 2.1.335, macOS, December 2026):

| | MCP tools loaded at session start |
|---|---|
| Without the mod | 21.0k tokens |
| With v0.1 (browser, artifacts, visualize) | 5.4k tokens |
| With v0.2 (adds Docs, session and terminal helpers) | ~3k tokens (estimated) |

v0.3 also defers rarely used Claude Code built-ins, which count under **System tools** in `/context`, not MCP tools.

Where the savings come from:

| Server | Tools | Tokens saved |
|---|---|---|
| `Claude_Browser` (built-in browser pane) | 20 | ~8.0k |
| `claude-artifacts` (the 7 that load up front) | 7 | ~6.4k |
| `visualize` (inline charts and diagrams) | 2 | ~1.5k |
| `ccd_session` (chapters, hand-offs, task cards, widgets) | 4 | ~1.3k |
| Docs connector (`1a59c906-...`) | 3 | ~0.7k |
| `terminal` (reading the Terminal panel) | 1 | ~0.4k |
| `claude-code-remote` (PR and URL watching in Remote Control sessions) | varies | not measured |
| Built-ins: `Workflow`, `ScheduleWakeup`, `ReadNotifications`, `ListAgents`, `SearchPlugins`, `SuggestPluginInstall`, `SuggestSkills`, `ReportFindings` | 8 | not measured (Workflow alone is ~4k) |

`SendUserFile` stays loaded on purpose: in Remote Control sessions it is how files reach your phone.

Your numbers depend on your app version and connectors. Run `/context` before and after to see yours.

## Install

In a terminal, at the Claude Code prompt:

```
/plugin install slim-desktop-tools --marketplace romanpeschke/slim-desktop-tools
```

Answer `y` to add the marketplace, then press Enter to install at the user scope. Or from a shell:

```bash
claude plugin install slim-desktop-tools --marketplace romanpeschke/slim-desktop-tools
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `romanpeschke/slim-desktop-tools`, then **Add plugin**.

The change applies to new sessions. Start one and run `/context` to check that **MCP tools** dropped.

## How it works

The whole mod is one hook in [`hooks/register.ts`](hooks/register.ts):

```ts
const DEFER = /^(mcp__(Claude_Browser|claude-artifacts|visualize|ccd_session|terminal|claude-code-remote|1a59c906-04da-521d-bda7-7f71b9f9e01c)__.+|Workflow|ScheduleWakeup|ReadNotifications|ListAgents|SearchPlugins|SuggestPluginInstall|SuggestSkills|ReportFindings)$/

on('tool.describe', { tool: DEFER }, async ($, e, next) => ({
  ...(await next(e)),
  isDeferred: true,
}))
```

When Claude Code builds a session's tool list, `tool.describe` fires once per tool. For the matching tools the hook returns `isDeferred: true`, so the session lists only the tool's name. The full schema loads through ToolSearch when Claude first calls it.

## Tradeoffs

- **One extra step on first use.** The first time a session uses the browser, an artifact or a chart, Claude runs one ToolSearch call to load the tool. After that it works as normal.
- **Nothing is disabled.** Every tool stays available. The servers' usage instructions still load, so Claude still knows the tools exist.
- **Built on an early-access API.** Mods use Claude Code's hooks API, which Anthropic marks as early access. A future release could change it. If **MCP tools** creeps back up after an update, check `/context` for what is loading.

## Customize

To defer other always-loaded tools, add their server names (or a built-in tool's name) to `DEFER` in `hooks/register.ts`. Leave `ccd_turn` alone: the app calls its tools every turn, so deferring them saves nothing. `/context` lists each loaded tool with its server and size.

## Uninstall

```bash
claude plugin uninstall slim-desktop-tools
```

## Background

This works around [anthropics/claude-code#76372](https://github.com/anthropics/claude-code/issues/76372), which asked for these desktop built-ins to be deferred like other MCP tools. That issue closed for inactivity without a fix.

## License

[MIT](LICENSE)
