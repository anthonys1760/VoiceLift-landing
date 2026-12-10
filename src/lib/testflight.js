import { useEffect, useState } from 'react'
import { TESTFLIGHT_URL } from '../config'

export function readTestFlightUrl() {
  if (typeof window !== 'undefined' && typeof window.__VL_TESTFLIGHT_URL === 'string') {
    return window.__VL_TESTFLIGHT_URL || TESTFLIGHT_URL
  }
  return TESTFLIGHT_URL
}

export function useTestFlightUrl() {
  const [url, setUrl] = useState(TESTFLIGHT_URL)
  useEffect(() => {
    setUrl(readTestFlightUrl())
  }, [])
  return url
}

export function testFlightAnchorProps(url) {
  if (!url) return null
  return {
    href: url,
    target: '_blank',
    rel: 'noopener noreferrer',
  }
}

export function testFlightCtaLabel(url) {
  return url ? 'Get TestFlight' : 'Request an invite'
}
