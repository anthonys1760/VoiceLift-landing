import { useEffect, useId, useRef, useState } from 'react'
import { getFormRenderedAt, readFirstTouch } from '../lib/attribution'
import { track } from '../lib/analytics'
import { useTestFlightUrl } from '../lib/testflight'
import { postWaitlist } from '../lib/waitlist'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const WATCH_PRIORITY_OPTIONS = [
  ['reliable_watch_sync', 'Reliable Watch sync'],
  ['tap_first_logging', 'Tap first logging'],
  ['watch_voice_logging', 'Watch voice logging'],
  ['motra_history_import', 'Motra history import'],
  ['auto_rep_detection', 'Auto rep detection'],
]

function validEmail(value) {
  const email = value.trim()
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email)
}

export default function WaitlistForm({
  variant = 'default',
  formLocation = 'final',
  location = 'bottom',
  showPriority = false,
  formId,
  submitLabel,
  microcopy,
  successCopy,
  compact = false,
}) {
  const touch = readFirstTouch()
  const renderedAt = getFormRenderedAt()
  const emailId = useId()
  const emailErrorId = useId()
  const successRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [serverError, setServerError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [usesWatch, setUsesWatch] = useState(true)
  const [usesMotra, setUsesMotra] = useState(false)
  const [watchPriority, setWatchPriority] = useState('')
  const testFlightUrl = useTestFlightUrl()
  const emailCta = submitLabel || (testFlightUrl ? 'Email me the link' : 'Request invite')
  const finePrint = microcopy || 'Email only. One note about TestFlight beta access. No spam.'
  const successDetail = successCopy || 'We’ll email you about TestFlight beta access.'

  useEffect(() => {
    if (success) successRef.current?.focus()
  }, [success])

  function onChip(chip, next) {
    if (chip === 'watch') setUsesWatch(next)
    if (chip === 'motra') setUsesMotra(next)
    track('waitlist_chip_toggle', { chip, value: next ? 'on' : 'off', location })
  }

  async function onSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const company = String(data.get('company_website') || '')
    const usesWatchValue = usesWatch ? 'yes' : 'no'
    const motraStatus = usesMotra ? 'current' : 'no'
    const selectedPriority = showPriority ? watchPriority : ''

    if (!validEmail(email)) {
      setEmailError(true)
      setServerError(false)
      return
    }

    setEmailError(false)
    setServerError(false)

    if (company.trim()) {
      setSuccess(true)
      return
    }

    setSubmitting(true)

    const payload = {
      email,
      uses_watch: usesWatchValue,
      motra_status: motraStatus,
      watch_priority: selectedPriority || null,
      company_website: company,
      form_rendered_at: Number(data.get('form_rendered_at')) || renderedAt,
      form_location: formLocation,
      location,
      source: location,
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
            uses_watch: usesWatchValue,
            motra_status: motraStatus,
            watch_priority: selectedPriority || 'none',
            form_location: formLocation,
            location,
            utm_source: touch.utm_source,
            utm_medium: touch.utm_medium,
            utm_campaign: touch.utm_campaign,
            utm_content: touch.utm_content,
          })
        }
        setSuccess(true)
      } else {
        track('waitlist_submit_error', { status: response.status, form_location: formLocation, location })
        setServerError(true)
      }
    } catch {
      track('waitlist_submit_error', { status: 0, form_location: formLocation, location })
      setServerError(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="success-panel" role="status" tabIndex={-1} ref={successRef}>
        <h2>You’re on the list.</h2>
        <p>{successDetail}</p>
      </div>
    )
  }

  const hero = formLocation === 'hero'

  return (
    <form
      id={formId}
      className={[
        'waitlist-form',
        hero ? 'waitlist-form--hero' : '',
        compact ? 'waitlist-form--compact' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onSubmit={onSubmit}
      noValidate
    >
      <div className="form">
        <label className="sr-only" htmlFor={emailId}>
          Email
        </label>
        <input
          id={emailId}
          className={emailError ? 'in inp-err' : 'in'}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@email.com"
          required
          aria-invalid={emailError || undefined}
          aria-describedby={emailError ? emailErrorId : undefined}
        />
        <button className="btn" type="submit" data-cta={location} disabled={submitting}>
          {submitting ? 'Sending…' : emailCta}
        </button>
      </div>

      {emailError ? (
        <p className="err-t" id={emailErrorId} role="alert">
          Enter a valid email, like you@example.com.
        </p>
      ) : null}

      {compact ? null : (
        <div className="chips">
          <label className={usesWatch ? 'chip on' : 'chip'}>
            <input
              type="checkbox"
              name="uses_watch"
              value="yes"
              checked={usesWatch}
              onChange={(event) => onChip('watch', event.target.checked)}
            />
            Apple Watch when you lift?
          </label>
          <label className={usesMotra ? 'chip on' : 'chip'}>
            <input
              type="checkbox"
              name="motra_status"
              value="current"
              checked={usesMotra}
              onChange={(event) => onChip('motra', event.target.checked)}
            />
            Using Motra?
          </label>
        </div>
      )}

      {showPriority ? (
        <fieldset className="priority">
          <legend>
            What matters most first? <small>Optional</small>
          </legend>
          <div className="chips" role="radiogroup" aria-label="What matters most first">
            {WATCH_PRIORITY_OPTIONS.map(([value, label]) => (
              <label className={watchPriority === value ? 'chip on' : 'chip'} key={value}>
                <input
                  type="radio"
                  name="watch_priority"
                  value={value}
                  checked={watchPriority === value}
                  onChange={() => setWatchPriority(value)}
                  onClick={(event) => {
                    if (watchPriority === value) {
                      event.preventDefault()
                      setWatchPriority('')
                    }
                  }}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <p className="fine">{finePrint}</p>
      {compact ? null : hero ? (
        <>
          <p className="fine only-m">Not affiliated with Motra, WHOOP, or Apple.</p>
          <p className="fine long">
            <span className="opt">Not affiliated with Motra, WHOOP, or Apple.</span>
          </p>
        </>
      ) : (
        <p className="fine">Not affiliated with Motra, WHOOP, or Apple.</p>
      )}

      <div className="hp" aria-hidden="true">
        <label>
          Company website
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <input type="hidden" name="form_rendered_at" value={renderedAt} suppressHydrationWarning />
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
    </form>
  )
}
