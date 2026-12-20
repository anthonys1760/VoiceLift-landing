import { useEffect, useId, useRef, useState } from 'react'
import { getFormRenderedAt, landingVariant, readFirstTouch } from '../lib/attribution'
import { track } from '../lib/analytics'
import { postWaitlist } from '../lib/waitlist'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validEmail(value) {
  const email = value.trim()
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email)
}

export default function FooterSignup() {
  const touch = readFirstTouch()
  const renderedAt = getFormRenderedAt()
  const emailId = useId()
  const emailErrorId = useId()
  const successRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [serverError, setServerError] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (success) successRef.current?.focus()
  }, [success])

  async function onSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const company = String(data.get('company_website') || '')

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
      uses_watch: '',
      motra_status: '',
      watch_priority: null,
      company_website: company,
      form_rendered_at: Number(data.get('form_rendered_at')) || renderedAt,
      form_location: 'footer',
      location: 'footer',
      source: 'footer',
      intent: 'app_store_updates',
      landing_variant: landingVariant(),
      utm_source: touch.utm_source || null,
      utm_medium: touch.utm_medium || null,
      utm_campaign: touch.utm_campaign || null,
      utm_content: touch.utm_content || null,
      referrer_host: touch.referrer_host || null,
    }

    try {
      const response = await postWaitlist(payload)
      if (response.ok) {
        track('waitlist_submit', {
          form_location: 'footer',
          location: 'footer',
          utm_source: touch.utm_source,
          utm_medium: touch.utm_medium,
          utm_campaign: touch.utm_campaign,
          utm_content: touch.utm_content,
        })
        setSuccess(true)
      } else {
        track('waitlist_submit_error', { status: response.status, form_location: 'footer', location: 'footer' })
        setServerError(true)
      }
    } catch {
      track('waitlist_submit_error', { status: 0, form_location: 'footer', location: 'footer' })
      setServerError(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="footer-signup">
      {success ? (
        <div className="success-panel" role="status" tabIndex={-1} ref={successRef}>
          <h2>You’re on the list.</h2>
          <p>We’ll email you when VoiceLift is on the App Store.</p>
        </div>
      ) : (
        <form id="footer-signup" className="waitlist-form waitlist-form--compact" onSubmit={onSubmit} noValidate>
          <p className="footer-signup-k">Not on iPhone yet</p>
          <p className="footer-signup-lede">Get an email when VoiceLift is on the App Store.</p>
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
            <button className="btn" type="submit" data-cta="footer" disabled={submitting}>
              {submitting ? 'Sending…' : 'Notify me'}
            </button>
          </div>
          {emailError ? (
            <p className="err-t" id={emailErrorId} role="alert">
              Enter a valid email, like you@example.com.
            </p>
          ) : null}
          <p className="fine">Email only. One note when it is on the App Store. No spam.</p>
          <div className="hp" aria-hidden="true">
            <label>
              Company website
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <input type="hidden" name="form_rendered_at" value={renderedAt} suppressHydrationWarning />
          <input type="hidden" name="form_location" value="footer" />
          <input type="hidden" name="intent" value="app_store_updates" />
          {serverError ? (
            <p className="form-alert" role="alert">
              <b>Something went wrong. You’re not on the list yet.</b> Try again, or email{' '}
              <a href="mailto:support@voicelift.app">support@voicelift.app</a>.
            </p>
          ) : null}
        </form>
      )}
    </div>
  )
}
