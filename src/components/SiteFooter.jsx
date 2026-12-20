import { Link } from 'react-router-dom'
import FooterSignup from './FooterSignup'
import { HashLink, HOME_SECTION_LINKS } from './HashLink'
import VoiceMark, { VoiceWord } from './VoiceMark'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Link className="logo" to="/" aria-label="VoiceLift home">
          <VoiceMark />
          <VoiceWord />
        </Link>
        <div className="footer-col">
          <nav className="footer-nav" aria-label="Footer">
            <Link to="/">Home</Link>
            {HOME_SECTION_LINKS.map((item) => (
              <HashLink key={item.hash} hash={`#${item.hash}`}>
                {item.label}
              </HashLink>
            ))}
            <Link to="/blog">Blog</Link>
            <Link to="/privacy">Privacy</Link>
          </nav>
          <FooterSignup />
          <p>
            © 2026 VoiceLift · <Link to="/blog">Blog</Link> · <Link to="/privacy">Privacy</Link> · Not affiliated with
            Motra, WHOOP, or Apple. Apple Watch and Apple Health are trademarks of Apple Inc.
          </p>
        </div>
      </div>
    </footer>
  )
}
