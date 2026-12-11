import WaitlistForm from './WaitlistForm'

const CARD_LABEL =
  'Example data. VoiceLift connected. User asks: Summarize my workout today. Answer: Upper Body: Machine High Row 300, Row 225. Duration 1 hour 9 minutes. Volume 26,505 pounds. Sets 22. Suggested questions: What did I bench last time? How did my curls trend this month?'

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

export default function AssistantSection({ variant }) {
  return (
    <section id="assistant" data-section="assistant" aria-labelledby="h-assistant">
      <div className="wrap assist">
        <div className="assist-copy">
          <span className="pill">Coming soon</span>
          <h2 id="h-assistant">Ask your AI about your lifts.</h2>
          <p className="lede">
            Connect <span className="assist-brand">VoiceLift MCP</span> to Claude and other AI assistants, then ask about
            your training in plain words. It reads your real logged sets and answers from them. Logging sets and
            building templates from your AI is on the roadmap.
          </p>
          <ul className="assist-proof">
            <li>
              <LockIcon />
              <span>Private to you: you sign in, and it only sees your own workouts.</span>
            </li>
            <li>
              <EyeIcon />
              <span>Read only for now: it answers questions today. Write access is on the roadmap.</span>
            </li>
            <li>
              <CheckIcon />
              <span>Tested with Claude: working end to end, not live yet.</span>
            </li>
          </ul>
          <div className="assist-cta">
            <WaitlistForm
              variant={variant}
              formLocation="assistant"
              location="assistant"
              formId="assistant-form"
              submitLabel="Get notified."
              microcopy="Email only. One note when the AI connection opens up. No spam."
              successCopy="We’ll email you one note when the AI connection opens up."
              compact
            />
            <p className="src">In development. VoiceLift is not affiliated with Anthropic.</p>
          </div>
        </div>
        <MockExchange />
      </div>
    </section>
  )
}
