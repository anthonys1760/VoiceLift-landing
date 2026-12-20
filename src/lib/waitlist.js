const DEFAULT_FORMSPREE_ENDPOINT = 'https://formspree.io/f/mqpbzldn'

export function getFormspreeEndpoint() {
  const endpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT
  if (typeof endpoint === 'string' && endpoint.trim()) return endpoint.trim()

  const id = import.meta.env.VITE_FORMSPREE_ID
  if (typeof id === 'string' && id.trim()) return `https://formspree.io/f/${id.trim()}`

  return DEFAULT_FORMSPREE_ENDPOINT
}

export async function postWaitlist(payload) {
  const location = payload.location || ''
  return fetch(getFormspreeEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      email: payload.email,
      _gotcha: payload.company_website || '',
      uses_watch: payload.uses_watch || '',
      motra_status: payload.motra_status || '',
      watch_priority: payload.watch_priority || '',
      location,
      source: payload.source || location,
      form_location: payload.form_location || '',
      intent: payload.intent || '',
      utm_source: payload.utm_source || '',
      utm_medium: payload.utm_medium || '',
      utm_campaign: payload.utm_campaign || '',
      utm_content: payload.utm_content || '',
      referrer_host: payload.referrer_host || '',
      landing_variant: payload.landing_variant || '',
    }),
  })
}
