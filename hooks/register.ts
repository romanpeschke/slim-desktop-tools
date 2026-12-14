import type { Register } from 'claude-code'

// Desktop built-in servers whose tools load in full every session.
// 1a59c906-... is the built-in Docs connector (the same id on every install checked).
const SERVERS = /^mcp__(Claude_Browser|claude-artifacts|visualize|ccd_session|terminal|1a59c906-04da-521d-bda7-7f71b9f9e01c)__/

export const register: Register = on => {
  on('tool.describe', { tool: SERVERS }, async ($, e, next) => ({
    ...(await next(e)),
    isDeferred: true,
  }))
}
