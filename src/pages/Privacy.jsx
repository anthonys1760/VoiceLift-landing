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
          <p className="updated">Last updated: December 2, 2026</p>

          <h2>What we collect</h2>
          <p>On this waitlist we collect:</p>
          <ul>
            <li>Your email address</li>
            <li>Two optional answers: whether you wear an Apple Watch when you lift, and whether you use Motra</li>
            <li>
              First-touch link data: utm_source, utm_medium, utm_campaign, utm_content, and the host of the site that
              referred you
            </li>
          </ul>
          <p>
            We do not store your IP address. The waitlist endpoint keeps a salted hash of it for rate limiting, and that
            hash is cleared after 30 days.
          </p>

          <h2>Why</h2>
          <p>
            We use your email to tell you when a VoiceLift beta opens, and to unsubscribe you if you ask. The optional
            answers and link data tell us whether people who lift with an Apple Watch, or who use Motra, want this. An
            answer is not a commitment to buy anything.
          </p>

          <h2>Who processes it</h2>
          <p>The waitlist is handled by:</p>
          <ul>
            <li>Vercel, which receives the form submission</li>
            <li>Supabase, which stores the waitlist row</li>
            <li>PostHog, which receives usage events such as page views and button clicks, and never your email</li>
          </ul>
          <p>
            Voice logging in the app is separate, and it is still in development. When that ships, a voice clip is sent
            to OpenAI Whisper to transcribe, and the text goes through OpenRouter to a model that reads the set.
            Supabase stores those logs. This waitlist does not collect voice.
          </p>

          <h2>Retention</h2>
          <p>
            We keep the waitlist row until you ask us to delete it. The salted IP hash used for rate limiting is purged
            at 30 days.
          </p>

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
