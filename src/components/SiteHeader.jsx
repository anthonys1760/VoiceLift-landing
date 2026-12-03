import { Link } from 'react-router-dom'

function HashLink({ hash, children, ...props }) {
  return (
    <a
      href={`/${hash}`}
      onClick={(event) => {
        const id = hash.slice(1) === 'join' ? 'waitlist' : hash.slice(1)
        const el = document.getElementById(id)
        if (!el) return
        event.preventDefault()
        el.scrollIntoView()
        window.history.pushState(null, '', hash)
      }}
      {...props}
    >
      {children}
    </a>
  )
}

export default function SiteHeader() {
  return (
    <header className="nav">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="VoiceLift home">
          <img src="/voicelift-mark.png" alt="" width="58" height="26" />
          VOICE<b>LIFT</b>
        </Link>
        <nav className="nl" aria-label="Primary">
          <HashLink hash="#watch">How it works</HashLink>
          <HashLink hash="#motra">Motra switch</HashLink>
          <HashLink hash="#faq">FAQ</HashLink>
          <HashLink className="btn" hash="#waitlist" data-cta="nav">
            Join waitlist
          </HashLink>
        </nav>
      </div>
    </header>
  )
}
