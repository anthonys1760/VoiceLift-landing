import { useEffect, useState } from 'react'
import {
  MCP_CLAUDE_CODE_COMMAND,
  MCP_SERVER_URL,
  MCP_WRITE_CONSENT_LABEL,
  MCP_WRITE_CONSENT_URL,
} from '../config'
import PhoneShot from './PhoneShot'
import { screens } from '../data/appScreens'

const CARD_LABEL =
  'Example data. VoiceLift connected. User asks: Summarize my workout today. Answer: Upper Body: Machine High Row 300, Row 225. Duration 1 hour 9 minutes. Volume 26,505 pounds. Sets 22. Suggested questions: What did I bench last time? How did my curls trend this month?'

const SUPPORTED_ASSISTANTS = [
  'Claude.ai',
  'Claude Desktop',
  'Claude Code',
  'Grok Bot',
  'Any OAuth 2.1 MCP client',
]

const SETUP_TABS = [
  {
    id: 'desktop',
    label: 'Claude.ai & Desktop',
    panelId: 'panel-claude-desktop',
    tabId: 'tab-claude-desktop',
  },
  {
    id: 'code',
    label: 'Claude Code',
    panelId: 'panel-claude-code',
    tabId: 'tab-claude-code',
  },
  {
    id: 'grok',
    label: 'Grok Bot',
    panelId: 'panel-grok-bot',
    tabId: 'tab-grok-bot',
  },
  {
    id: 'other',
    label: 'Other MCP clients',
    panelId: 'panel-other-mcp',
    tabId: 'tab-other-mcp',
  },
]

function LockIcon() {
  return (
    <svg className="assist-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <rect x="3.5" y="7.5" width="9" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.25 7.5V5.4a2.75 2.75 0 0 1 5.5 0v2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg className="assist-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        d="M1.5 8s2.4-4.25 6.5-4.25S14.5 8 14.5 8s-2.4 4.25-6.5 4.25S1.5 8 1.5 8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="8" r="1.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="assist-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 8.2 7.1 10.3 11.2 5.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function MockExchange() {
  return (
    <div className="assist-mock" role="img" aria-label={CARD_LABEL}>
      <div className="assist-card" aria-hidden="true">
        <div className="assist-card-head">
          <span className="assist-tag">Example data</span>
          <span className="assist-status">
            <i />
            VoiceLift connected
          </span>
        </div>
        <div className="assist-turn assist-turn--user">
          <p>Summarize my workout today.</p>
        </div>
        <div className="assist-turn assist-turn--reply">
          <p>Upper Body: Machine High Row 300, Row 225.</p>
          <dl className="assist-stats">
            <div>
              <dt>Duration</dt>
              <dd>1h 09m</dd>
            </div>
            <div>
              <dt>Volume</dt>
              <dd>26,505 lb</dd>
            </div>
            <div>
              <dt>Sets</dt>
              <dd>22</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="assist-prompts" aria-hidden="true">
        <span>What did I bench last time?</span>
        <span>How did my curls trend this month?</span>
      </div>
    </div>
  )
}

function ConsentLink() {
  return <a href={MCP_WRITE_CONSENT_URL}>{MCP_WRITE_CONSENT_LABEL}</a>
}

function InlineCode({ children, block = false }) {
  if (block) {
    return <code className="assist-code assist-code--block">{children}</code>
  }
  return <code className="assist-code assist-code--inline">{children}</code>
}

function fallbackCopy(value) {
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.setAttribute('aria-hidden', 'true')
  area.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0'
  document.body.appendChild(area)
  area.focus()
  area.select()
  area.setSelectionRange(0, value.length)
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(area)
  return ok
}

async function copyText(value) {
  if (fallbackCopy(value)) return true
  if (!navigator.clipboard?.writeText) return false
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}

function CopyField({ label, value, id }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function onCopy() {
    try {
      await copyText(value)
    } finally {
      setCopied(true)
    }
  }

  return (
    <div className="assist-copy-row">
      <p className="assist-copy-label" id={id}>
        {label}
      </p>
      <div className="assist-copy-box">
        <code className="assist-code assist-code--url" aria-labelledby={id}>
          {value}
        </code>
        <button type="button" className="assist-copy-btn" onClick={onCopy} aria-live="polite">
          {copied ? (
            'Copied'
          ) : (
            <>
              <span className="assist-copy-short">Copy</span>
              <span className="assist-copy-long">Copy server URL</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function SetupPanel({ tab }) {
  if (tab === 'desktop') {
    return (
      <ol className="assist-steps">
        <li>Open Settings and go to Connectors.</li>
        <li>
          Click Add custom connector and name it <InlineCode>VoiceLift</InlineCode>.
        </li>
        <li>Paste the server URL from above as the remote MCP server URL.</li>
        <li>Leave OAuth Client ID and Secret blank, click Add, then click Connect.</li>
        <li>
          Sign in with your VoiceLift account on <InlineCode>voicelift.app</InlineCode>. Writing is off for each app
          until you turn it on at <ConsentLink />.
        </li>
      </ol>
    )
  }
  if (tab === 'code') {
    return (
      <ol className="assist-steps">
        <li>
          Run <InlineCode block>{MCP_CLAUDE_CODE_COMMAND}</InlineCode> in your terminal.
        </li>
        <li>
          Run <InlineCode>/mcp</InlineCode> inside Claude Code and approve access in your browser.
        </li>
      </ol>
    )
  }
  if (tab === 'grok') {
    return (
      <ol className="assist-steps">
        <li>
          Paste the server URL from above in any Grok Bot chat and ask your bot to add VoiceLift MCP.
        </li>
        <li>
          Confirm adding the server, then sign in on the connect card through <InlineCode>voicelift.app</InlineCode>.
        </li>
        <li>Your VoiceLift tools are now available across your bots.</li>
      </ol>
    )
  }
  return (
    <ol className="assist-steps">
        <li>Add the server URL from above as a remote HTTP MCP server.</li>
      <li>
        Sign in through OAuth 2.1 (Dynamic Client Registration is enabled, so no Client ID or Secret is required).
      </li>
    </ol>
  )
}

function ClaudeSetup() {
  const [tab, setTab] = useState('desktop')

  return (
    <div className="assist-setup">
      <div className="assist-setup-lead">
        <h3 className="assist-setup-title">Connect to Claude, Grok Bot, or any MCP client</h3>
        <p className="assist-setup-note">
          Writing is off for each app until you turn it on at <ConsentLink />.
        </p>
        <CopyField id="mcp-server-url-label" label="Server URL" value={MCP_SERVER_URL} />
      </div>
      <div className="assist-setup-guide">
        <div className="assist-tabs" role="tablist" aria-label="Setup instructions">
          {SETUP_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={item.tabId}
              aria-selected={tab === item.id}
              aria-controls={item.panelId}
              className={tab === item.id ? 'is-on' : undefined}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {SETUP_TABS.map((item) => (
          <div
            key={item.panelId}
            className="assist-panel"
            role="tabpanel"
            id={item.panelId}
            aria-labelledby={item.tabId}
            hidden={tab !== item.id}
          >
            <SetupPanel tab={item.id} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AssistantSection() {
  return (
    <section id="assistant" data-section="assistant" aria-labelledby="h-assistant">
      <div className="wrap assist">
        <div className="assist-intro">
          <span className="pill">Write is live</span>
          <h2 id="h-assistant">Ask your AI about your lifts.</h2>
        </div>
        <div className="assist-main">
          <div className="assist-copy">
            <p className="k">VoiceLift MCP</p>
            <h3>Connect Claude, Grok Bot, or any MCP client.</h3>
            <p className="lede">
              Connect <span className="assist-brand">VoiceLift MCP</span> to Claude, Grok Bot, or any OAuth 2.1 MCP
              client, then ask about your training in plain words. It reads your real logged sets and answers from them.
              VoiceLift MCP write is now live. A connected AI assistant can draft, create, update and undo workout
              templates. Ask it to draft a Push Day template, then open the app and review it.
            </p>
            <div className="assist-supported">
              <p className="assist-supported-label" id="assist-supported-label">
                Supported AI assistants
              </p>
              <ul className="assist-chips" aria-labelledby="assist-supported-label">
                {SUPPORTED_ASSISTANTS.map((name) => (
                  <li key={name}>
                    <span className="assist-chip">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <MockExchange />
        </div>
        <div className="assist-spotter">
          <div className="assist-spotter-copy">
            <p className="k">Optional · Spotter</p>
            <h3>Optional · Built into VoiceLift. Zero setup.</h3>
            <p className="lede">
              Spotter is your AI training partner inside the app. Ask about form tips, what to work on next based on
              recent workouts, progress, or breaking through a plateau. Open it on iPhone and start asking. No connector
              to add.
            </p>
          </div>
          <PhoneShot
            className="iphone--assist"
            screen="iphone-spotter-assist"
            src={screens.spotter}
            alt="VoiceLift iPhone TestFlight beta, Spotter: Heavy Upper Body Compound Day workout card with exercise illustrations, Start Workout, Save as Template, and refinement chips."
          />
        </div>
        <ul className="assist-proof">
          <li>
            <LockIcon />
            <span>Private to you: you sign in, and it only sees your own workouts.</span>
          </li>
          <li>
            <EyeIcon />
            <span>
              Writing is off for each app until you turn it on at <ConsentLink />. It can&apos;t log or delete sets or
              change your history.
            </span>
          </li>
          <li>
            <CheckIcon />
            <span>
              Tested: a template an assistant saved showed up in the app. Undo works for 7 days, unless the template was
              edited since.
            </span>
          </li>
        </ul>
        <div className="assist-cta">
          <ClaudeSetup />
          <p className="src">VoiceLift is not affiliated with Anthropic or xAI.</p>
        </div>
      </div>
    </section>
  )
}
