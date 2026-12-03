import { Link } from 'react-router-dom'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <p>
            © 2026 VoiceLift · Built by{' '}
            <a className="inline" href="https://anthonysdigital.net/" rel="author">
              Anthony Smith
            </a>
          </p>
          <p>Not affiliated with Motra, WHOOP, or Apple. Apple Watch and Apple Health are trademarks of Apple Inc.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/privacy">Privacy</Link>
          <a href="mailto:support@voicelift.app">Contact</a>
        </nav>
      </div>
    </footer>
  )
}
