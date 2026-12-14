import type { Register } from 'claude-code'

export const register: Register = on => {
  on('tool.describe', { tool: /^mcp__(Claude_Browser|claude-artifacts|visualize)__/ }, async ($, e, next) => ({
    ...(await next(e)),
    isDeferred: true,
  }))
}
