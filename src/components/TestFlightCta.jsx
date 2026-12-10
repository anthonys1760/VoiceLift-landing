import { HashLink } from './HashLink'
import { testFlightAnchorProps, testFlightCtaLabel, useTestFlightUrl } from '../lib/testflight'

export default function TestFlightCta({ className, 'data-cta': dataCta, children, onNavigate }) {
  const url = useTestFlightUrl()
  const external = testFlightAnchorProps(url)
  const label = children ?? testFlightCtaLabel(url)

  if (external) {
    return (
      <a className={className} data-cta={dataCta} onClick={onNavigate} {...external}>
        {label}
      </a>
    )
  }

  return (
    <HashLink className={className} hash="#waitlist" data-cta={dataCta} onNavigate={onNavigate}>
      {label}
    </HashLink>
  )
}
