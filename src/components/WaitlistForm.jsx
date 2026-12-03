import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFormRenderedAt, readFirstTouch } from '../lib/attribution'
import { track } from '../lib/analytics'
import { postWaitlist } from '../lib/waitlist'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const WATCH_OPTIONS = [
  ['yes', 'Yes'],
  ['no', 'No'],
  ['considering', 'Thinking of getting one'],
]

const MOTRA_OPTIONS = [
  ['current', 'Yes, currently'],
  ['former', 'Used it before'],
  ['no', 'No'],
]

const WATCH_PRIORITY_OPTIONS = [
  ['auto_rep_detection', 'Auto-rep detection'],
  ['watch_voice_logging', 'Watch voice logging'],
  ['motra_history_import', 'Motra history import'],
]

function validEmail(value) {
  const email = value.trim()
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email)
}

export default function WaitlistForm({ variant = 'default', formLocation = 'final' }) {
  const touch = readFirstTouch()
  const renderedAt = getFormRenderedAt()
  const emailId = useId()
  const emailErrorId = useId()
  const successRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [serverError, setServerError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [watchPriority, setWatchPriority] = useState('')

  useEffect(() => {
    if (success) successRef.current?.focus()
  }, [success])

  async function onSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const company = String(data.get('company_website') || '')
    const usesWatch = String(data.get('uses_watch') || '')
    const motraStatus = String(data.get('motra_status') || '')
    const selectedPriority = watchPriority

    if (!validEmail(email)) {
      setEmailError(true)
      setServerError(false)
      return
    }

    setEmailError(false)
    setServerError(false)
    setSubmitting(true)

    const payload = {
      email,
      uses_watch: usesWatch || null,
      motra_status: motraStatus || null,
      watch_priority: selectedPriority || null,
      company_website: company,
      form_rendered_at: Number(data.get('form_rendered_at')) || renderedAt,
      form_location: formLocation,
      landing_variant: variant,
      utm_source: touch.utm_source || null,
      utm_medium: touch.utm_medium || null,
      utm_campaign: touch.utm_campaign || null,
      utm_content: touch.utm_content || null,
      referrer_host: touch.referrer_host || null,
    }

    try {
      const response = await postWaitlist(payload)
      if (response.ok) {
        if (!company.trim()) {
          track('waitlist_submit', {
            uses_watch: usesWatch,
            motra_status: motraStatus,
            watch_priority: selectedPriority || 'none',
            form_location: formLocation,
            utm_source: touch.utm_source,
            utm_medium: touch.utm_medium,
            utm_campaign: touch.utm_campaign,
            utm_content: touch.utm_content,
          })
        }
        setSuccess(true)
      } else {
        track('waitlist_submit_error', { status: response.status, form_location: formLocation })
        setServerError(true)
      }
    } catch {
      track('waitlist_submit_error', { status: 0, form_location: formLocation })
      setServerError(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="success-panel" role="status" tabIndex={-1} ref={successRef}>
        <h2>You’re on the list.</h2>
        <p>We’ll email you when there’s a beta.</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="field">
        <label className="l" htmlFor={emailId}>
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          aria-invalid={emailError || undefined}
          aria-describedby={emailError ? emailErrorId : undefined}
          className={emailError ? 'inp-err' : undefined}
        />
        {emailError ? (
          <p className="err-t" id={emailErrorId} role="alert">
            Enter a valid email, like you@example.com.
          </p>
        ) : null}
      </div>

      <fieldset className="field">
        <legend className="l">
          Apple Watch when you lift? <small>Optional</small>
        </legend>
        <div className="chips" role="radiogroup">
          {WATCH_OPTIONS.map(([value, label]) => (
            <label className="chip" key={value}>
              <input type="radio" name="uses_watch" value={value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="l">
          Using Motra? <small>Optional</small>
        </legend>
        <div className="chips" role="radiogroup">
          {MOTRA_OPTIONS.map(([value, label]) => (
            <label className="chip" key={value}>
              <input type="radio" name="motra_status" value={value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="l">
          What matters most first? <small>Optional</small>
        </legend>
        <div className="chips chips--priority" role="radiogroup">
          {WATCH_PRIORITY_OPTIONS.map(([value, label]) => (
            <label className="chip" key={value}>
              <input
                type="radio"
                name="watch_priority"
                value={value}
                checked={watchPriority === value}
                onChange={() => setWatchPriority(value)}
                onClick={() => {
                  if (watchPriority === value) setWatchPriority('')
                }}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="hp" aria-hidden="true">
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <input type="hidden" name="form_rendered_at" value={renderedAt} />
      <input type="hidden" name="form_location" value={formLocation} />
      <input type="hidden" name="landing_variant" value={variant} />
      <input type="hidden" name="utm_source" value={touch.utm_source || ''} />
      <input type="hidden" name="utm_medium" value={touch.utm_medium || ''} />
      <input type="hidden" name="utm_campaign" value={touch.utm_campaign || ''} />
      <input type="hidden" name="utm_content" value={touch.utm_content || ''} />
      <input type="hidden" name="referrer_host" value={touch.referrer_host || ''} />

      {serverError ? (
        <p className="form-alert" role="alert">
          <b>Something went wrong. You’re not on the list yet.</b> Try again, or email{' '}
          <a href="mailto:support@voicelift.app">support@voicelift.app</a>.
        </p>
      ) : null}

      <button className="btn" type="submit" data-cta="final" disabled={submitting}>
        {submitting ? 'Joining…' : 'Join the Apple Watch waitlist'}
      </button>
      <p className="consent">
        We’ll email you about the VoiceLift beta only. Unsubscribe any time. <Link to="/privacy">Privacy</Link>
      </p>
    </form>
  )
}
