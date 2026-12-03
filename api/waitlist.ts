import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { createClient } from '@supabase/supabase-js'

/**
 * Vercel serverless waitlist endpoint.
 * GitHub Pages does not run this file. Deploy it on Vercel with
 * SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and WAITLIST_IP_SALT.
 * Do not put those values in VITE_ variables or commit them.
 */

const ALLOWED_ORIGIN = 'https://voicelift.app'
const MAX_BODY = 2048
const MIN_SUBMIT_MS = 2000
const CONSENT_VERSION = '2026-12-02'

const WATCH = new Set(['yes', 'no', 'considering'])
const MOTRA = new Set(['current', 'former', 'no'])
const LOCATIONS = new Set(['hero', 'motra', 'final'])
const VARIANTS = new Set(['default', 'motra'])

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const config = {
  api: { bodyParser: false },
}

type Body = Record<string, unknown>

function send(res: ServerResponse, status: number, body: { ok: boolean }, origin?: string) {
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function log(result: string, extra: Record<string, string | number> = {}) {
  console.info(JSON.stringify({ event: 'waitlist', result, ...extra }))
}

function header(req: IncomingMessage, name: string) {
  const value = req.headers[name]
  return Array.isArray(value) ? value[0] : value
}

function clientIp(req: IncomingMessage) {
  const forwarded = header(req, 'x-forwarded-for') || ''
  const first = forwarded.split(',')[0]?.trim()
  return first || req.socket.remoteAddress || 'unknown'
}

function clip(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim()
  if (!cleaned) return null
  return cleaned.slice(0, max)
}

function enumOrNull(value: unknown, allowed: Set<string>) {
  if (value == null || value === '') return null
  if (typeof value !== 'string' || !allowed.has(value)) return undefined
  return value
}

function renderedAtMs(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value)
    if (Number.isFinite(parsed)) return parsed
    const asNumber = Number(value)
    if (Number.isFinite(asNumber)) return asNumber
  }
  return null
}

function readBody(req: IncomingMessage) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too_large'), { code: 'too_large' }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const origin = header(req, 'origin')
  const allowed = origin === ALLOWED_ORIGIN

  if (req.method === 'OPTIONS') {
    if (!allowed) {
      res.statusCode = 403
      res.end()
      return
    }
    res.statusCode = 204
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.setHeader('Access-Control-Max-Age', '86400')
    res.setHeader('Vary', 'Origin')
    res.end()
    return
  }

  if (!allowed) {
    log('forbidden_origin')
    send(res, 403, { ok: false })
    return
  }

  if (req.method !== 'POST') {
    send(res, 405, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const contentLength = Number(header(req, 'content-length') || 0)
  if (contentLength > MAX_BODY) {
    send(res, 413, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  let raw: Buffer
  try {
    raw = await readBody(req)
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : ''
    send(res, code === 'too_large' ? 413 : 400, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  if (raw.length > MAX_BODY) {
    send(res, 413, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  let body: Body
  try {
    const parsed = JSON.parse(raw.toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      send(res, 400, { ok: false }, ALLOWED_ORIGIN)
      return
    }
    body = parsed as Body
  } catch {
    send(res, 400, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const honeypot = typeof body.company_website === 'string' ? body.company_website.trim() : ''
  const rendered = renderedAtMs(body.form_rendered_at)
  const elapsed = rendered == null ? -1 : Date.now() - rendered
  if (honeypot || rendered == null || elapsed < MIN_SUBMIT_MS) {
    log('dropped')
    send(res, 200, { ok: true }, ALLOWED_ORIGIN)
    return
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    send(res, 400, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const usesWatch = enumOrNull(body.uses_watch, WATCH)
  const motraStatus = enumOrNull(body.motra_status, MOTRA)
  const formLocation = enumOrNull(body.form_location, LOCATIONS)
  const landingVariant = enumOrNull(body.landing_variant, VARIANTS)
  if (usesWatch === undefined || motraStatus === undefined || formLocation === undefined || landingVariant === undefined) {
    send(res, 400, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const salt = process.env.WAITLIST_IP_SALT
  if (!url || !serviceKey || !salt) {
    log('missing_config')
    send(res, 500, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const ipHash = createHash('sha256').update(`${clientIp(req)}${salt}`).digest('hex')
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  await supabase.from('waitlist_signups').update({ ip_hash: null }).not('ip_hash', 'is', null).lt('created_at', cutoff)

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count, error: countError } = await supabase
    .from('waitlist_signups')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', since)

  if (countError) {
    log('db_error', { step: 'rate_limit' })
    send(res, 500, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  if ((count ?? 0) >= 5) {
    log('rate_limited')
    send(res, 429, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  const { error: insertError } = await supabase.rpc('insert_waitlist_signup', {
    p_email: email,
    p_uses_watch: usesWatch,
    p_motra_status: motraStatus,
    p_utm_source: clip(body.utm_source, 100),
    p_utm_medium: clip(body.utm_medium, 100),
    p_utm_campaign: clip(body.utm_campaign, 100),
    p_utm_content: clip(body.utm_content, 100),
    p_referrer_host: clip(body.referrer_host, 253),
    p_landing_variant: landingVariant,
    p_form_location: formLocation,
    p_ip_hash: ipHash,
    p_consent_version: CONSENT_VERSION,
  })

  if (insertError) {
    log('db_error', { step: 'insert' })
    send(res, 500, { ok: false }, ALLOWED_ORIGIN)
    return
  }

  log('accepted')
  send(res, 200, { ok: true }, ALLOWED_ORIGIN)
}
