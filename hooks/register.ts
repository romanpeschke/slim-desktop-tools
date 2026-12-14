import type { Register } from 'claude-code'

// Matches two kinds of tool that load in full every session and are rarely used:
// 1. Tools of the desktop app's built-in MCP servers: Claude_Browser, claude-artifacts,
//    visualize, ccd_session, terminal, claude-code-remote, and the built-in Docs connector
//    (1a59c906-..., the same id on every install checked).
// 2. Claude Code's own tools: Workflow, ScheduleWakeup, ReadNotifications, ListAgents,
//    SearchPlugins, SuggestPluginInstall, SuggestSkills, ReportFindings.
//    SendUserFile stays loaded: it is how files reach the phone in Remote Control sessions.
const DEFER = /^(mcp__(Claude_Browser|claude-artifacts|visualize|ccd_session|terminal|claude-code-remote|1a59c906-04da-521d-bda7-7f71b9f9e01c)__.+|Workflow|ScheduleWakeup|ReadNotifications|ListAgents|SearchPlugins|SuggestPluginInstall|SuggestSkills|ReportFindings)$/

export const register: Register = on => {
  on('tool.describe', { tool: DEFER }, async ($, e, next) => ({
    ...(await next(e)),
    isDeferred: true,
  }))
}
