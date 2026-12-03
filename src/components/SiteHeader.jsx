import { Link } from 'react-router-dom'

export default function SiteHeader() {
  return (
    <header className="nav">
      <div className="wrap">
        <Link className="brand" to="/" aria-label="VoiceLift home">
          <img src="/voicelift-mark.png" alt="" />
          <b>VOICE<i>LIFT</i></b>
        </Link>
        <nav className="nav-r" aria-label="Primary">
          <Link className="t" to="/#faq">FAQ</Link>
          <Link className="btn" to="/#join" data-cta="nav">Join waitlist</Link>
        </nav>
      </div>
    </header>
  )
}
