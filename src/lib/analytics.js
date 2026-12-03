import posthog from 'posthog-js'

const ALLOWED_KEYS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'referrer_host',
  'variant',
  'device',
  'location',
  'uses_watch',
  'motra_status',
  'form_location',
  'status',
  'section',
])

const CLOSED = {
  variant: new Set(['default', 'motra']),
  device: new Set(['mobile', 'desktop']),
  location: new Set(['nav', 'hero', 'motra', 'watch', 'final']),
  uses_watch: new Set(['yes', 'no', 'considering']),
  motra_status: new Set(['current', 'former', 'no']),
  form_location: new Set(['hero', 'motra', 'final']),
  section: new Set(['watch', 'motra', 'faq']),
}

let ready = false
let lastLandingView = 0

function sanitize(props) {
  const clean = {}
  for (const [key, value] of Object.entries(props || {})) {
    if (!ALLOWED_KEYS.has(key) || value == null || value === '') continue
    if (typeof value === 'number' && Number.isFinite(value)) {
      if (key === 'status') clean.status = value
      continue
    }
    if (typeof value !== 'string') continue
    if (value.includes('@') || value.length > 100) continue
    if (CLOSED[key] && !CLOSED[key].has(value)) continue
    clean[key] = value
  }
  return clean
}

export function initAnalytics() {
  const key = import.meta.env.VITE_POSTHOG_KEY
  if (!key || ready) return
  try {
    posthog.init(key, {
      api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
      persistence: 'memory',
      autocapture: false,
      disable_session_recording: true,
      capture_pageview: false,
      capture_pageleave: false,
      person_profiles: 'identified_only',
      before_send: (event) => {
        if (!event) return event
        const props = event.properties || {}
        for (const key of Object.keys(props)) {
          const value = props[key]
          if (key === 'email' || key === '$email' || key === '$set' || key === '$set_once') {
            delete props[key]
            continue
          }
          if (typeof value === 'string' && value.includes('@')) delete props[key]
        }
        return event
      },
    })
    ready = true
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-cta]') : null
      if (!target) return
      const location = target.getAttribute('data-cta')
      track('waitlist_cta_click', { location })
    })
  } catch {
    ready = false
  }
}

export function track(event, props) {
  if (!import.meta.env.VITE_POSTHOG_KEY || !ready) return
  posthog.capture(event, sanitize(props))
}

export function trackLandingView(props) {
  const now = Date.now()
  if (now - lastLandingView < 1000) return
  lastLandingView = now
  track('landing_view', props)
}
