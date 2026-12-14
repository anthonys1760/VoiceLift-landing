/** Public TestFlight join URL. Null until a public testflight.apple.com/join link exists. */
export const TESTFLIGHT_URL = null

export const MCP_SERVER_URL = 'https://bucklibqqypatjhvwcjr.supabase.co/functions/v1/mcp'

export const MCP_CLAUDE_CODE_COMMAND = `claude mcp add --transport http voicelift ${MCP_SERVER_URL}`

export const MCP_WRITE_CONSENT_URL = 'https://voicelift.app/oauth/consent'
export const MCP_WRITE_CONSENT_LABEL = 'voicelift.app/oauth/consent'
