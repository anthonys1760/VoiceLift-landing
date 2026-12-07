import { Link } from 'react-router-dom'
import VoiceMark, { VoiceWord } from './VoiceMark'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="VoiceLift home">
          <VoiceMark />
          <VoiceWord />
        </Link>
        <p>
          © 2026 VoiceLift · <Link to="/blog">Blog</Link> · <Link to="/privacy">Privacy</Link> · Not affiliated with
          Motra, WHOOP, or Apple.
          Apple Watch and Apple Health are trademarks of Apple Inc.
        </p>
      </div>
    </footer>
  )
}
