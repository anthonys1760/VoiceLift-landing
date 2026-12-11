import { useState } from 'react'
import { Link } from 'react-router-dom'
import AnnouncementBanner from './AnnouncementBanner'
import { HashLink, HOME_SECTION_LINKS } from './HashLink'
import TestFlightCta from './TestFlightCta'
import VoiceMark, { VoiceWord } from './VoiceMark'

function NavLinks({ onNavigate, className, label, id, hidden }) {
  return (
    <nav className={className} aria-label={label} id={id} hidden={hidden || undefined}>
      <Link to="/" onClick={onNavigate}>
        Home
      </Link>
      {HOME_SECTION_LINKS.map((item) => (
        <HashLink key={item.hash} hash={`#${item.hash}`} onNavigate={onNavigate}>
          {item.label}
        </HashLink>
      ))}
      <Link className="nav-blog" to="/blog" onClick={onNavigate}>
        Blog
      </Link>
      <TestFlightCta className="btn" data-cta="nav" onNavigate={onNavigate} />
    </nav>
  )
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="site-chrome">
      <AnnouncementBanner />
      <header className={open ? 'nav nav-open' : 'nav'}>
        <div className="wrap">
          <Link className="logo" to="/" aria-label="VoiceLift home" onClick={close}>
            <VoiceMark />
            <VoiceWord />
          </Link>
          <NavLinks onNavigate={close} className="nl" label="Primary" />
          <button
            type="button"
            className="nav-toggle"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
        <NavLinks
          onNavigate={close}
          className={open ? 'nav-drawer open' : 'nav-drawer'}
          label="Menu"
          id="site-menu"
          hidden={!open}
        />
      </header>
    </div>
  )
}
