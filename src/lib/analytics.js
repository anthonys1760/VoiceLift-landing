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
  'watch_priority',
  'form_location',
  'status',
  'section',
  'chip',
  'value',
])

const CLOSED = {
  variant: new Set(['default', 'motra']),
  device: new Set(['mobile', 'desktop']),
  location: new Set(['nav', 'hero', 'sticky', 'compare', 'bottom', 'motra', 'watch', 'final', 'assistant', 'footer']),
  uses_watch: new Set(['yes', 'no', 'considering']),
  motra_status: new Set(['current', 'former', 'no']),
  watch_priority: new Set([
    'auto_rep_detection',
    'watch_voice_logging',
    'motra_history_import',
    'reliable_watch_sync',
    'tap_first_logging',
    'none',
  ]),
  form_location: new Set(['hero', 'motra', 'final', 'bottom', 'assistant', 'footer']),
  section: new Set(['watch', 'motra', 'faq', 'compare', 'iphone', 'assistant', 'familiar', 'watch-first', 'founder']),
  chip: new Set(['watch', 'motra']),
  value: new Set(['on', 'off', 'yes', 'no']),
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

function gtag(...args) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag(...args)
}

/** Prefer explicit data attributes; otherwise infer from surrounding markup. */
export function resolveTestFlightPlacement(link) {
  const explicit = link.dataset.cta || link.dataset.placement
  if (explicit) return explicit
  if (link.closest('.blog-post-content, .blog-post-container, article.blog-post-content')) {
    return 'blog_inline'
  }
  if (link.closest('header, nav')) return 'nav'
  if (link.closest('footer')) return 'footer'
  return 'inline'
}

function onDocumentClick(event) {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return
  const link = target.closest('a[href*="testflight.apple.com"]')
  if (!link || typeof window.gtag !== 'function') return

  window.gtag('event', 'testflight_click', {
    placement: resolveTestFlightPlacement(link),
    link_url: link.href,
    page_path: window.location.pathname,
    transport_type: 'beacon',
  })
}

export function initAnalytics() {
  if (ready) return
  ready = true
  document.addEventListener('click', onDocumentClick)
}

/** GA4 only. VoiceLift websites do not load PostHog. */
export function track(event, props) {
  gtag('event', event, sanitize(props))
}

export function trackLandingView(props) {
  const now = Date.now()
  if (now - lastLandingView < 1000) return
  lastLandingView = now
  track('landing_view', props)
}
