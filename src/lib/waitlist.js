export async function postWaitlist(payload) {
  const endpoint = import.meta.env.VITE_WAITLIST_ENDPOINT
  if (endpoint) {
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  }

  const formspreeId = import.meta.env.VITE_FORMSPREE_ID
  if (formspreeId) {
    return fetch(`https://formspree.io/f/${formspreeId}`, {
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
        utm_source: payload.utm_source || '',
        utm_medium: payload.utm_medium || '',
        utm_campaign: payload.utm_campaign || '',
        utm_content: payload.utm_content || '',
        referrer_host: payload.referrer_host || '',
        landing_variant: payload.landing_variant || '',
        form_location: payload.form_location || '',
      }),
    })
  }

  return new Response(null, { status: 503 })
}
