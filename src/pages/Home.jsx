import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import WaitlistForm from '../components/WaitlistForm'
import WatchConcept from '../components/WatchConcept'
import { track, trackLandingView } from '../lib/analytics'
import { deviceClass, landingVariant, readFirstTouch } from '../lib/attribution'

const PHONE_W = 828
const PHONE_H = 1736

export default function Home() {
  const [variant, setVariant] = useState(landingVariant)

  useEffect(() => {
    const sync = () => setVariant(landingVariant())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    if (window.location.hash === '#join') {
      document.getElementById('waitlist')?.scrollIntoView()
    }
  }, [])

  useEffect(() => {
    const touch = readFirstTouch()
    trackLandingView({
      utm_source: touch.utm_source,
      utm_medium: touch.utm_medium,
      utm_campaign: touch.utm_campaign,
      utm_content: touch.utm_content,
      referrer_host: touch.referrer_host,
      variant: landingVariant(),
      device: deviceClass(),
    })
  }, [])

  useEffect(() => {
    const seen = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const section = entry.target.getAttribute('data-section')
          if (!section || seen.has(section)) continue
          seen.add(section)
          if (section === 'compare') track('compare_view', { location: 'compare', section })
          else if (section === 'iphone') track('iphone_section_view', { section })
          else track('section_view', { section })
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.5 },
    )
    for (const name of ['compare', 'watch', 'iphone', 'motra', 'faq']) {
      const el = document.getElementById(name)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const heroForm = document.getElementById('hero-form')
    const waitlist = document.getElementById('waitlist')
    if (!heroForm || !waitlist) return undefined
    const visible = new Map([
      [heroForm, true],
      [waitlist, false],
    ])
    const sync = () => {
      const show = visible.get(heroForm) === false && visible.get(waitlist) === false
      document.body.classList.toggle('bar', show)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target, entry.isIntersecting)
        sync()
      },
      { threshold: 0 },
    )
    observer.observe(heroForm)
    observer.observe(waitlist)
    return () => {
      observer.disconnect()
      document.body.classList.remove('bar')
    }
  }, [])

  return (
    <div className="vl-page vl-home">
      <a className="skip" href="#waitlist">
        Skip to waitlist
      </a>
      <SiteHeader />
      <main id="main">
        <header className="hero" id="top">
          <div className="glow" aria-hidden="true" />
          <div className="floor" aria-hidden="true" />
          <div className="hero-l">
            <p className="hero-eyebrow">
              <i aria-hidden="true" />
              Motra leaves the App Store Mar 31, 2027 · Watch app in development
            </p>
            <h1 id="h1">
              Say your set.
              <br />
              <span>It’s logged.</span>
            </h1>
            <p className="sub">
              Speak the lift, weight and reps on your Apple Watch. <b>The plates get logged too</b>, with a rest timer on
              your wrist.
              <span className="opt"> Motra history import is planned.</span>
            </p>
            <WaitlistForm variant={variant} formLocation="hero" location="hero" formId="hero-form" />
          </div>
          <div className="hero-r">
            <div className="tele">
              <b>YOU SAY</b>
              <span>225 for 5</span>
            </div>
            <WatchConcept screen="say" />
            <p className="cap">Concept render. Not a screenshot of shipped software.</p>
          </div>
          <div className="strip" aria-label="What’s in development and what’s planned">
            <div className="wrap">
              <div className="it">
                Voice + weight &amp; reps
                <span className="pill">In development</span>
              </div>
              <div className="it">
                Rest timer &amp; haptics
                <span className="pill">In development</span>
              </div>
              <div className="it">
                Motra CSV import
                <span className="pill plan">
                  Planned · <span className="pill-tail">Coming in beta</span>
                </span>
              </div>
              <div className="it">
                Auto-rep counting
                <span className="pill plan">Planned · Post-beta</span>
              </div>
            </div>
          </div>
        </header>

        <section id="compare" data-section="compare" aria-labelledby="h-compare">
          <div className="wrap">
            <p className="k">The trade-off</p>
            <h2 id="h-compare">
              A watch can count motion.
              <br />
              It can’t see the plates.
            </h2>
            <p className="lede">
              VoiceLift focuses on accurate weights and exercise names by voice, so you aren&apos;t fixing sets by hand
              afterward. Here is how that compares, plainly.
            </p>
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Capability</span>
                  </th>
                  <th scope="col" className="vl">
                    VoiceLift on Watch
                    <span className="pill">In development</span>
                  </th>
                  <th scope="col">
                    Motra
                    <span className="pill end">Ending Mar 31, 2027</span>
                  </th>
                  <th scope="col">
                    Other lifting apps
                    <span className="pill plan">Hevy, Strong, etc.</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Captures exact weight and exercise name by voice</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Yes: weight and lift name
                    <span className="sm">“Bench, 225 for 5”</span>
                  </td>
                  <td data-l="Motra">Motion detection of reps</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Some offer voice logging (Splyt)</td>
                </tr>
                <tr>
                  <th scope="row">No phone out between sets</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Yes, on your wrist
                  </td>
                  <td data-l="Motra">Yes, on Apple Watch (until Mar 2027)</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">Apple Watch support past Mar 2027</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    In development
                  </td>
                  <td data-l="Motra">No: Motra tech moves into WHOOP, not Apple Watch</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Have Apple Watch apps</td>
                </tr>
                <tr>
                  <th scope="row">Rest timer + haptics on wrist</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    In development
                  </td>
                  <td data-l="Motra">Rest notifications</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">Motra CSV history import</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill plan">Planned · Coming in beta</span>
                  </td>
                  <td data-l="Motra">Export CSV: You → Settings → Export Workout Data</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Not applicable</td>
                </tr>
                <tr>
                  <th scope="row">Auto-rep counting</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill plan">Planned · Post-beta</span>
                  </td>
                  <td data-l="Motra">Yes, core feature</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app (Splyt Auto Reps)</td>
                </tr>
              </tbody>
            </table>
            <p className="src">
              Motra facts from <a href="https://www.motra.com/whoop">motra.com/whoop</a>. VoiceLift is independent and not
              affiliated with Motra, WHOOP, or Apple. Some Watch lifting apps already offer voice logging; Splyt documents
              voice logging and Auto Reps on Apple Watch with Splyt Pro (
              <a href="https://splyt.fit/help/voice-logging">splyt.fit/help/voice-logging</a>).
            </p>
          </div>
        </section>

        <section id="watch" data-section="watch" aria-labelledby="h-watch">
          <div className="wrap">
            <p className="k">The Watch app</p>
            <h2 id="h-watch">
              Three taps of your wrist,
              <br />
              not a phone in your hand.
            </h2>
            <p className="lede">
              Design concept of what we’re building. Every Watch screen below is a preview, not software you can install.
            </p>
            <div className="beats">
              <article className="beat">
                <span className="k">01 · Voice log</span>
                <div className="wz">
                  <WatchConcept screen="say" variant="beat" />
                </div>
                <h3>Say it</h3>
                <p>“225 for 5.” Lift, weight and reps land as one set. Check it, tweak reps with the Crown, log it.</p>
              </article>
              <article className="beat">
                <span className="k">02 · Rest timer</span>
                <div className="wz">
                  <WatchConcept screen="rest" variant="beat" />
                </div>
                <h3>Rest, with a haptic</h3>
                <p>The timer starts when the set is logged and taps your wrist when it’s time to go again.</p>
              </article>
              <article className="beat">
                <span className="k">03 · Apple Health</span>
                <div className="wz">
                  <WatchConcept screen="summary" variant="beat" />
                </div>
                <h3>Saved to Apple Health</h3>
                <p>Your session lands as an Apple Health workout. Sets sync to the iPhone app when it’s in range.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="iphone" data-section="iphone" aria-labelledby="h-iphone">
          <div className="wrap">
            <div className="ip-lock">
              <div>
                <span className="pill redesign">Redesign preview</span>
                <h2 id="h-iphone">
                  The phone these sets
                  <br />
                  will sync to.
                </h2>
                <p className="lede">
                  Listen, confirm with the muscles worked, then see it in your feed. Watch sync is in development.
                </p>
                <div className="sync">
                  <span className="pill">Watch sync · In development</span>
                  <span className="pill plan">Concept preview · Watch</span>
                </div>
              </div>
              <div className="lockup">
                <div className="glow" aria-hidden="true" />
                <img
                  className="ph"
                  src="/phone-trends.png"
                  width={PHONE_W}
                  height={PHONE_H}
                  alt="Redesign preview of the VoiceLift iPhone Trends screen: sample bench press history. Not an App Store build."
                  loading="lazy"
                  decoding="async"
                />
                <WatchConcept screen="summary" />
              </div>
            </div>
            <div className="three">
              <figure>
                <img
                  src="/phone-listen.png"
                  width={PHONE_W}
                  height={PHONE_H}
                  alt="Redesign preview, Voice Listen: sample 225 lb × 5 with one thumb-zone mic. Not an App Store build."
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  Voice Listen
                  <span>225 lb × 5, one thumb-zone mic.</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  src="/phone-confirm.png"
                  width={PHONE_W}
                  height={PHONE_H}
                  alt="Redesign preview, Parsed Confirm: Barbell Bench Press 225 lb × 5 with chest, front delts, and triceps highlighted. Not an App Store build."
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  Confirm + muscles worked
                  <span>Chest primary; front delts and triceps secondary.</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  src="/phone-feed.png"
                  width={PHONE_W}
                  height={PHONE_H}
                  alt="Redesign preview, Workout Feed: sample lifts and weekly volume. Not an App Store build."
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  Workout Feed
                  <span>Today’s lifts and the week’s volume.</span>
                </figcaption>
              </figure>
            </div>
            <p className="src center">
              Redesign screens, sample data. Not yet in an App Store build. Muscle diagram geometry:
              react-native-body-highlighter (MIT).
            </p>
          </div>
        </section>

        <section id="motra" data-section="motra" aria-labelledby="h-motra">
          <div className="wrap">
            <p className="k">If you use Motra</p>
            <h2 id="h-motra">Bringing your Motra history.</h2>
            <p className="lede">
              Motra is being folded into WHOOP. Its features won’t come to Apple Watch, but your workout history is yours
              to export.
            </p>
            <div className="tl">
              <div className="st">
                <b>
                  <time dateTime="2027-01-01">Jan 1, 2027</time>
                </b>
                <p>Motra subscriptions stop selling and renewing.</p>
              </div>
              <div className="st">
                <b>
                  <time dateTime="2027-02-01">Feb 1, 2027</time>
                </b>
                <p>Motra tech moves into the WHOOP app, which needs a WHOOP device and membership. Not on Apple Watch.</p>
              </div>
              <div className="st now">
                <b>
                  <time dateTime="2027-03-31">Mar 31, 2027</time>
                </b>
                <p>Motra is removed from the App Store.</p>
              </div>
            </div>
            <div className="steps">
              <div className="c">
                <span className="k">01</span>
                <h3>Export from Motra</h3>
                <p>You → Settings → Export Workout Data. A CSV arrives by email in about 5–15 minutes.</p>
              </div>
              <div className="c">
                <span className="k">02</span>
                <h3>Keep it, decide later</h3>
                <p>The file works with any app that can read it. Your history isn’t trapped.</p>
              </div>
              <div className="c">
                <span className="pill plan">Planned · Coming in beta</span>
                <h3>Import into VoiceLift</h3>
                <p>
                  Not shipped yet. Planned for beta; the waitlist helps decide how far import goes and when it lands.
                </p>
              </div>
            </div>
            <p className="src">
              Source: <a href="https://www.motra.com/whoop">motra.com/whoop</a>. VoiceLift is independent and not affiliated
              with Motra, WHOOP, or Apple.
            </p>
          </div>
        </section>

        <section id="data" aria-labelledby="h-priv">
          <div className="wrap priv">
            <div>
              <p className="k">Your data</p>
              <h2 id="h-priv">
                What happens
                <br />
                to your data.
              </h2>
              <Link to="/privacy">Read the privacy policy →</Link>
            </div>
            <ul>
              <li>
                <b>Encrypted in transit and at rest.</b>
              </li>
              <li>
                Your voice clip is sent to <b>OpenAI</b> to transcribe it.
              </li>
              <li>
                The parsed text goes through <b>OpenRouter</b> to read the set.
              </li>
              <li>We don’t sell your data.</li>
            </ul>
          </div>
        </section>

        <section id="faq" data-section="faq" aria-labelledby="h-faq">
          <div className="wrap">
            <p className="k">FAQ</p>
            <h2 id="h-faq">Straight answers</h2>
            <dl className="faq">
              <div>
                <dt>What if the AI gets it wrong?</dt>
                <dd>You see the set before it’s saved and can edit weight or reps. Nothing is logged without your confirm.</dd>
              </div>
              <div>
                <dt>Do I need my phone?</dt>
                <dd>
                  Sets save on the watch and sync when your phone is back in range. Turning speech into a set needs your
                  phone and an internet connection.
                </dd>
              </div>
              <div>
                <dt>Which Watches and iPhones?</dt>
                <dd>Not decided yet. We’ll publish a minimum before the beta, not before.</dd>
              </div>
              <div>
                <dt>Will it count my reps automatically?</dt>
                <dd>
                  <span className="pill plan">Planned · Post-beta</span> You name or pick the lift, then the Watch counts
                  the reps. It isn’t in the first beta.
                </dd>
              </div>
              <div>
                <dt>Will it detect which exercise I’m doing?</dt>
                <dd>No. You say or pick the lift. We’re not promising automatic exercise detection.</dd>
              </div>
              <div>
                <dt>When does it ship, and what will it cost?</dt>
                <dd>
                  There’s no ship date yet. A personal Apple Watch proof of concept (a native SwiftUI companion to the
                  iPhone app) is being built either way. The waitlist decides how far it goes and whether and when there
                  is a public beta. Joining is a vote, not a purchase. The free beta includes up to 500 voice logs a
                  month. Longer-term pricing is undecided, with no lifetime or founding-member offers.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="waitlist" aria-labelledby="h-join">
          <div className="wrap">
            <div className="wl">
              <p className="k">Early access</p>
              <h2 id="h-join">Join the Apple Watch waitlist.</h2>
              <p className="lede">
                The waitlist decides how far the Watch companion goes and whether there is a public beta.
              </p>
              <WaitlistForm variant={variant} formLocation="final" location="bottom" showPriority />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className="sticky" id="sticky">
        <div className="t">
          <b>Watch app in development</b>
          Email only. No spam.
        </div>
        <a className="btn" href="#waitlist" data-cta="sticky">
          Join Watch Beta
        </a>
      </div>
    </div>
  )
}
