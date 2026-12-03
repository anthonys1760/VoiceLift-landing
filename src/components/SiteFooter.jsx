import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="VoiceLift home">
          <img src="/voicelift-mark.png" alt="" width="58" height="26" />
          VOICE<b>LIFT</b>
        </Link>
        <p>
          © 2026 VoiceLift · <Link to="/privacy">Privacy</Link> · Not affiliated with Motra, WHOOP, or Apple.
          Apple Watch and Apple Health are trademarks of Apple Inc.
        </p>
      </div>
    </footer>
  )
}
