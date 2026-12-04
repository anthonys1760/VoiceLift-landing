import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'

export default function Privacy() {
  return (
    <div className="vl-page">
      <a className="skip" href="#privacy-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="privacy-content">
        <article className="wrap legal">
          <p className="eyebrow">Privacy</p>
          <h1>Privacy policy</h1>
          <p className="updated">Last updated: December 4, 2026</p>

          <h2>What we collect</h2>
          <p>On this waitlist we collect:</p>
          <ul>
            <li>Your email address</li>
            <li>
              Two optional answers shown on every waitlist form: whether you wear an Apple Watch when you lift, and
              whether you use Motra
            </li>
            <li>
              An optional “what matters most first” poll on the bottom waitlist form only (auto-rep detection, Watch
              voice logging, or Motra history import)
            </li>
            <li>
              First-touch link data: utm_source, utm_medium, utm_campaign, utm_content, and the host of the site that
              referred you
            </li>
            <li>Where you submitted from (hero or bottom), plus a landing_variant label for this page</li>
            <li>
              A hidden honeypot field (labeled company website) used only to catch spam bots; humans leave it blank
            </li>
          </ul>

          <h2>Why</h2>
          <p>
            We use your email to tell you when a VoiceLift beta opens, and to unsubscribe you if you ask. A personal
            Apple Watch proof of concept is being built either way; optional answers and link data help decide how far
            it goes and whether and when there is a public beta. Joining is a vote, not a purchase.
          </p>

          <h2>Who processes it</h2>
          <ul>
            <li>GitHub Pages hosts this website</li>
            <li>Formspree receives the waitlist form submission</li>
            <li>
              Google Analytics 4 (GA4) receives usage events, such as page views and button clicks, and never your
              email
            </li>
          </ul>
          <p>
            Voice logging in the app is separate, and it is still in development. When that ships, a voice clip is sent
            to OpenAI Whisper to transcribe, and the text goes through OpenRouter to a model that reads the set. This
            waitlist does not collect voice.
          </p>

          <h2>Retention</h2>
          <p>Formspree keeps the waitlist submission until you ask us to delete it.</p>

          <h2>Deletion and unsubscribe</h2>
          <p>
            Email <a href="mailto:support@voicelift.app">support@voicelift.app</a> and we will delete your row or mark
            you unsubscribed. That mailbox is the deletion path for this list.
          </p>

          <h2>Sale of data</h2>
          <p>We don’t sell your data. Waitlist details are encrypted in transit and at rest.</p>

          <h2>Contact</h2>
          <p>
            Questions go to <a href="mailto:support@voicelift.app">support@voicelift.app</a>. VoiceLift is not affiliated
            with Motra, WHOOP, or Apple.
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}
