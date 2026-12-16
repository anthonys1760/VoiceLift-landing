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
          <p className="updated">Last updated: December 16, 2026</p>

          <h2>What we collect</h2>
          <p>On this TestFlight invite form we collect:</p>
          <ul>
            <li>Your email address</li>
            <li>
              Two optional answers shown on every invite form: whether you wear an Apple Watch when you lift, and
              whether you use Motra
            </li>
            <li>
              An optional “what matters most first” poll on the bottom invite form only (Reliable Watch sync, Tap first
              logging, Watch voice logging, Motra history import, or auto rep detection)
            </li>
            <li>
              First-touch link data: utm_source, utm_medium, utm_campaign, utm_content, and the host of the site that
              referred you
            </li>
            <li>
              Where you submitted from (hero or bottom), plus a landing_variant label for this page
            </li>
            <li>
              A hidden honeypot field (labeled company website) used only to catch spam bots; humans leave it blank
            </li>
          </ul>

          <h2>Why</h2>
          <p>
            We use your email to send a TestFlight invite, and to unsubscribe you if you ask. VoiceLift is in beta on
            TestFlight for iPhone and Apple Watch. Optional answers and link data help decide how far it goes. Requesting
            an invite is a vote, not a purchase.
          </p>

          <h2>Who processes it</h2>
          <ul>
            <li>GitHub Pages hosts this website</li>
            <li>Formspree receives the TestFlight invite form submission</li>
            <li>
              Google Analytics 4 (GA4) receives usage events, such as page views and button clicks, and never your
              email
            </li>
          </ul>
          <p>
            Voice logging in the app is separate from this form. A voice clip is sent to OpenAI Whisper to transcribe,
            and the text goes through OpenRouter to a model that reads the set. This form does not collect voice.
          </p>
          <p>
            On your iPhone, if you tap Connect Apple Health under a workout, VoiceLift reads your heart rate for the
            time of that workout and your date of birth, to draw its heart rate chart and training zones. These are
            read each time the workout is shown; they are not saved by VoiceLift or sent anywhere.
          </p>

          <h2>VoiceLift MCP</h2>
          <p>
            Connecting an external AI client to VoiceLift MCP uses OAuth 2.1. Reads stay on for a connected client.
            Writing is off for each app until you turn it on at{' '}
            <a href="https://voicelift.app/oauth/consent">voicelift.app/oauth/consent</a>. A connected AI assistant can
            draft, create, update and undo workout templates. Undo works for 7 days, unless the template was edited
            since. It can&apos;t log or delete sets or change your history. You choose which client connects, and you
            can revoke access anytime.
          </p>

          <h2>Retention</h2>
          <p>Formspree keeps the invite form submission until you ask us to delete it.</p>

          <h2>Deletion and unsubscribe</h2>
          <p>
            Email <a href="mailto:support@voicelift.app">support@voicelift.app</a> and we will delete your row or mark
            you unsubscribed. That mailbox is the deletion path for this list.
          </p>

          <h2>Sale of data</h2>
          <p>We don’t sell your data. Invite form details are encrypted in transit and at rest.</p>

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
