const STORAGE_KEY = 'vl_first_touch'
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']

function clip(value, max = 100) {
  if (!value) return ''
  return String(value).replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max)
}

function emptyTouch() {
  return { referrer_host: '', utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '' }
}

function referrerHost() {
  try {
    if (typeof document === 'undefined' || !document.referrer) return ''
    return new URL(document.referrer).host.slice(0, 253)
  } catch {
    return ''
  }
}

export function captureFirstTouch() {
  if (typeof window === 'undefined') return emptyTouch()

  try {
    const existing = localStorage.getItem(STORAGE_KEY)
    if (existing) return JSON.parse(existing)
  } catch {
    /* storage unavailable */
  }

  const params = new URLSearchParams(window.location.search)
  const touch = { referrer_host: referrerHost() }
  for (const key of UTM_KEYS) touch[key] = clip(params.get(key))

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(touch))
  } catch {
    /* storage unavailable */
  }
  return touch
}

export function readFirstTouch() {
  if (typeof window === 'undefined') return emptyTouch()
  try {
    const existing = localStorage.getItem(STORAGE_KEY)
    if (existing) return JSON.parse(existing)
  } catch {
    /* storage unavailable */
  }
  return captureFirstTouch()
}

export function markFormRendered() {
  if (typeof window === 'undefined') return 0
  if (!window.__vlFormRenderedAt) window.__vlFormRenderedAt = Date.now()
  return window.__vlFormRenderedAt
}

export function getFormRenderedAt() {
  return markFormRendered()
}

export function landingVariant() {
  if (typeof window === 'undefined') return 'default'
  const params = new URLSearchParams(window.location.search)
  const campaign = (params.get('utm_campaign') || '').toLowerCase()
  if (campaign.startsWith('motra') || window.location.hash === '#motra') return 'motra'
  return 'default'
}

export function deviceClass() {
  if (typeof window === 'undefined') return 'desktop'
  return window.matchMedia('(max-width: 720px)').matches ? 'mobile' : 'desktop'
}
