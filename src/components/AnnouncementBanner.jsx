import { useEffect } from 'react'
import { TESTFLIGHT_BANNER_STORAGE_KEY } from '../config'
import { HashLink } from './HashLink'
import { testFlightAnchorProps, testFlightCtaLabel, useTestFlightUrl } from '../lib/testflight'

const BANNER_OFF_CLASS = 'tf-banner-off'

function isBannerDismissed() {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains(BANNER_OFF_CLASS)
}

function persistDismissed() {
  document.documentElement.classList.add(BANNER_OFF_CLASS)
  try {
    localStorage.setItem(TESTFLIGHT_BANNER_STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
}

export default function AnnouncementBanner() {
  const url = useTestFlightUrl()
  const external = testFlightAnchorProps(url)
  const ctaLabel = testFlightCtaLabel(url)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      if (isBannerDismissed()) return
      persistDismissed()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="tf-banner" role="region" aria-labelledby="tf-banner-msg">
      <div className="wrap tf-banner-inner">
        <p id="tf-banner-msg">
          VoiceLift is now on TestFlight for iPhone and Apple Watch.{' '}
          {external ? (
            <a data-cta="nav" {...external}>
              {ctaLabel}
            </a>
          ) : (
            <HashLink hash="#waitlist" data-cta="nav">
              {ctaLabel}
            </HashLink>
          )}
        </p>
        <button type="button" className="tf-banner-dismiss" aria-label="Dismiss TestFlight announcement" onClick={persistDismissed}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
  )
}
