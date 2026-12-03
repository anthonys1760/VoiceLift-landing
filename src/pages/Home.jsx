import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import WaitlistForm from '../components/WaitlistForm'
import WatchConcept from '../components/WatchConcept'
import { track, trackLandingView } from '../lib/analytics'
import { deviceClass, landingVariant, readFirstTouch } from '../lib/attribution'

const SECTIONS = ['watch', 'motra', 'faq']

export default function Home() {
  const [variant, setVariant] = useState(landingVariant)

  useEffect(() => {
    const sync = () => setVariant(landingVariant())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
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
          track('section_view', { section })
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.35 },
    )
    for (const name of SECTIONS) {
      const el = document.getElementById(name)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  const motra = variant === 'motra'

  return (
    <div className="vl-page">
      <a className="skip" href="#join">
        Skip to waitlist
      </a>
      <SiteHeader />
      <main id="main">
        <section className="hero" style={{ padding: 0 }} aria-labelledby="h1">
          <div className="wrap">
            <div className="hero-copy">
              <p className="eyebrow">Apple Watch app in development</p>
              {motra ? (
                <h1 id="h1">
                  Motra leaves the App Store March 31.
                  <span>Log your lifts by voice from your Apple Watch.</span>
                </h1>
              ) : (
                <h1 id="h1">
                  Say your set.
                  <span>It’s logged.</span>
                </h1>
              )}
              <p className="sub">
                VoiceLift for Apple Watch: <strong>speak the lift, weight and reps on your wrist.</strong> No band, no
                phone out.
              </p>
              <div className="hero-cta">
                <a className="btn btn--lg" href="#join" data-cta="hero">
                  Join the Apple Watch waitlist
                </a>
                <a className="link" href="#watch">
                  See the Watch concept
                </a>
              </div>
              <p className="fine">
                Not affiliated with Motra, WHOOP, or Apple.
                <span className="x"> The Watch app isn’t built yet; the waitlist is how we find out if it should be.</span>
              </p>
            </div>
            <div className="hero-fig">
              <span className="badge badge--concept tag">Concept preview</span>
              <span className="callout callout--l">Lift, weight and reps in one phrase</span>
              <span className="callout callout--r">Crown adjusts reps before you log</span>
              <WatchConcept screen="say" hero />
              <p className="cap">Concept render. Not a screenshot of shipped software.</p>
            </div>
          </div>
        </section>

        <section className="thesis rule" aria-label="Why voice">
          <div className="wrap">
            <p>
              A watch can count motion, but it can’t see the plates. <em>Say “225 for 5”</em> on your wrist and weight,
              reps and sets are logged together, with a rest timer, no phone out, and your Motra history carried over{' '}
              <span className="badge badge--plan">Planned · Coming in beta</span>
            </p>
          </div>
        </section>

        <section id="watch" data-section="watch" className="rule" aria-labelledby="h-watch">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">The Watch app</p>
              <h2 id="h-watch">Three taps of your wrist, not a phone in your hand.</h2>
              <p>This is what we’re building toward. Every Watch screen below is a design concept, not software you can install.</p>
            </div>
            <div className="beats-wrap">
              <div className="beats">
                <figure className="beat">
                  <div className="pills">
                    <span className="badge badge--concept">Concept preview</span>
                    <span className="badge badge--dev">In development</span>
                  </div>
                  <div className="wf">
                    <WatchConcept screen="say" />
                  </div>
                  <p className="n">01</p>
                  <h3>Say it</h3>
                  <p>“225 for 5.” Lift, weight and reps land as one set. Check it, tweak reps with the Crown, log it.</p>
                </figure>
                <figure className="beat">
                  <div className="pills">
                    <span className="badge badge--concept">Concept preview</span>
                    <span className="badge badge--dev">In development</span>
                  </div>
                  <div className="wf">
                    <WatchConcept screen="rest" />
                  </div>
                  <p className="n">02</p>
                  <h3>Rest, with a haptic</h3>
                  <p>The rest timer starts when the set is logged and taps your wrist when it’s time to go again.</p>
                </figure>
                <figure className="beat">
                  <div className="pills">
                    <span className="badge badge--concept">Concept preview</span>
                    <span className="badge badge--dev">In development</span>
                  </div>
                  <div className="wf">
                    <WatchConcept screen="summary" />
                  </div>
                  <p className="n">03</p>
                  <h3>Saved to Apple Health</h3>
                  <p>Your session runs as an Apple Health workout, so heart rate and calories save with it.</p>
                </figure>
              </div>
              <p className="sync-line">Phone in the locker? Sets save on the watch and sync when your phone is back in range.</p>
            </div>

            <h2 className="status-title" id="status">
              What’s real, what’s planned
            </h2>
            <div className="status" role="list">
              <div className="status-row" role="listitem">
                <div className="k">
                  <span className="badge badge--dev">In development</span>
                  <h3>First Watch beta</h3>
                </div>
                <ul>
                  <li>Voice logging on the Watch</li>
                  <li>Set + rest timer with haptics</li>
                  <li>Workout saved to Apple Health</li>
                  <li>Sync to the VoiceLift iPhone app</li>
                </ul>
              </div>
              <div className="status-row" role="listitem">
                <div className="k">
                  <span className="badge badge--plan">Planned · Coming in beta</span>
                  <h3>Motra CSV import</h3>
                </div>
                <p>Bring your Motra export in. Not built yet; it lands in the beta once it is.</p>
              </div>
            </div>
            <div className="status-gap">
              <span>After the first beta</span>
            </div>
            <div className="status" style={{ borderTop: 0 }} role="list">
              <div className="status-row status-row--post" role="listitem">
                <div className="k">
                  <span className="badge badge--post">Planned · Post-beta</span>
                  <h3>Auto-rep counting</h3>
                </div>
                <p>
                  You name or pick the exercise, then the Watch counts reps. Not in the first beta, and not promised for
                  any date.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="iphone" className="rule" aria-labelledby="h-iphone">
          <div className="wrap">
            <div className="sec-head sec-head--app">
              <div className="app-kicker">
                <p className="eyebrow">The iPhone app</p>
                <span className="badge badge--build">iPhone app · Current build</span>
              </div>
              <h2 id="h-iphone">The phone these sets will sync to.</h2>
              <p>Screens from the current VoiceLift iPhone build, not a concept. Watch sync to this app is in development.</p>
            </div>
            <div className="phones">
              <figure className="phone-card">
                <div className="device">
                  <div className="device-screen">
                    <img
                      src="/screen-workout.png"
                      width="780"
                      height="1688"
                      alt="VoiceLift iPhone app, current build: listening to “Bench press, 225 for 5”, parsed as 225 lb × 5, with a rest timer and Tap or Hold to Speak"
                    />
                  </div>
                </div>
                <figcaption>
                  <h3>Voice listen</h3>
                  <p>Tap or hold to speak a set.</p>
                </figcaption>
              </figure>
              <figure className="phone-card">
                <div className="device">
                  <div className="device-screen">
                    <img
                      src="/screen-detail.png"
                      width="780"
                      height="1688"
                      alt="VoiceLift iPhone app, current build: Confirm Set for Barbell Bench Press, 225 lb and 5 reps, with Log Set and Re-speak"
                    />
                  </div>
                </div>
                <figcaption>
                  <h3>Confirm, then log</h3>
                  <p>Review the set before it’s saved.</p>
                </figcaption>
              </figure>
              <figure className="phone-card">
                <div className="device">
                  <div className="device-screen">
                    <img
                      src="/screen-feed.png"
                      width="780"
                      height="1688"
                      alt="VoiceLift iPhone app, current build: this week’s 48,650 lb volume, 4 sessions, and today’s lifts with a PR badge"
                    />
                  </div>
                </div>
                <figcaption>
                  <h3>Your feed</h3>
                  <p>Today’s lifts and the week’s volume.</p>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section id="motra" data-section="motra" className="rule" aria-labelledby="h-motra">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">If you use Motra</p>
              <h2 id="h-motra">Bringing your Motra history</h2>
              <p>
                Motra is being folded into WHOOP. Its features won’t come to Apple Watch, but your workout history is
                yours to export.
              </p>
            </div>
            <div className="timeline">
              <div className="tl">
                <time dateTime="2027-01-01">Jan 1, 2027</time>
                <p>Motra subscriptions stop selling and renewing.</p>
              </div>
              <div className="tl">
                <time dateTime="2027-02-01">Feb 1, 2027</time>
                <p>Motra’s tech moves into the WHOOP app, which needs a WHOOP device and membership. Not on Apple Watch.</p>
              </div>
              <div className="tl">
                <time dateTime="2027-03-31">Mar 31, 2027</time>
                <p>Motra is removed from the App Store.</p>
              </div>
            </div>
            <p className="tl-src">
              Source: <a className="link" href="https://www.motra.com/whoop">motra.com/whoop</a>. VoiceLift is
              independent, and not affiliated with Motra, WHOOP, or Apple.
            </p>
            <div className="steps">
              <div className="step">
                <h3>Export from Motra</h3>
                <p>
                  <code>You → Settings → Export Workout Data</code>. A CSV arrives by email in about 5–15 minutes.{' '}
                  <a className="link" href="https://help.motra.com/en/articles/10057923-data-import-and-export">
                    Motra’s help page
                  </a>
                  .
                </p>
              </div>
              <div className="step">
                <h3>Export now, decide later</h3>
                <p>Keep the file whatever you pick next. It’s your history, and it works with any app that can read it.</p>
              </div>
              <div className="step">
                <span className="badge badge--plan">Planned · Coming in beta</span>
                <h3>Import into VoiceLift</h3>
                <p>Not built yet. We’ll build it if enough of you want it.</p>
              </div>
            </div>
            <p className="motra-cta">
              <a className="link" href="#join" data-cta="motra">
                Tell us you’d use import
              </a>
            </p>
          </div>
        </section>

        <section id="voice" className="rule" aria-labelledby="h-voice">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">How voice logging works</p>
              <h2 id="h-voice">A watch can count motion. It can’t see the plates.</h2>
              <p>So you say the weight. Here’s what you say and what VoiceLift reads back.</p>
            </div>
            <div className="voice">
              <div>
                <div className="ledger" role="table" aria-label="Examples of voice input and parsed output">
                  <div className="ledger-h eyebrow" role="row">
                    <span role="columnheader">You say</span>
                    <span role="columnheader">VoiceLift reads</span>
                  </div>
                  <div className="ledger-r" role="row">
                    <p className="say" role="cell">“225 for 5, felt easy”</p>
                    <div className="read" role="cell">
                      <b>225 lb × 5</b>
                      <span>Which lift? Squat, bench… it asks if it’s unclear.</span>
                    </div>
                  </div>
                  <div className="ledger-r" role="row">
                    <p className="say" role="cell">“Leg press, 4 plates, 3 sets of 12”</p>
                    <div className="read" role="cell">
                      <b>Leg press · 4 plates · 3 × 12</b>
                      <span>Works on machines, where wrist sensors struggle.</span>
                    </div>
                  </div>
                  <div className="ledger-r" role="row">
                    <p className="say" role="cell">“Superset curls and press”</p>
                    <div className="read" role="cell">
                      <b>Superset: curls + press</b>
                      <span>Logged as a pair.</span>
                    </div>
                  </div>
                </div>
                <p className="confirm">
                  <b>Confirm before save.</b> You see the set first and can edit weight or reps. Nothing is logged until
                  you say so.
                </p>
              </div>
              <figure className="phone">
                <img
                  src="/screen-trends.png"
                  alt="Screenshot of the current VoiceLift iPhone app showing a 225 lb × 5 bench press personal record and top weight over the last 6 sessions"
                  width="780"
                  height="1688"
                />
                <figcaption>
                  <b>VoiceLift iPhone app, current build.</b> Watch sync to this app is in development.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="rule" aria-labelledby="h-fit">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">Who this is for</p>
              <h2 id="h-fit">Plainly: is this for you?</h2>
            </div>
            <div className="fit">
              <div className="yes">
                <h3>It’s for you if you</h3>
                <ul>
                  <li>Want fast logging that includes the weight</li>
                  <li>Already wear an Apple Watch when you lift</li>
                  <li>Don’t want to buy a band or a hardware membership</li>
                </ul>
              </div>
              <div className="no">
                <h3>It’s not for you if you</h3>
                <ul>
                  <li>Need the watch to work out which exercise you’re doing, on its own, today. Other apps do that.</li>
                </ul>
                <p className="note">
                  Counting reps once you name the lift is <span className="badge badge--post">Planned · Post-beta</span>,
                  not day one.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="privacy" className="rule" aria-labelledby="h-priv">
          <div className="wrap priv">
            <div className="sec-head sec-head--flush">
              <p className="eyebrow">Privacy</p>
              <h2 id="h-priv">What happens to your data</h2>
              <p>
                Plain version. The full one is on the <Link className="link" to="/privacy">privacy page</Link>.
              </p>
            </div>
            <dl>
              <div>
                <dt>This waitlist</dt>
                <dd>
                  We collect your email, your two optional answers, and which link brought you here. Formspree receives
                  the submission. Delete it any time by emailing <b>support@voicelift.app</b>.
                </dd>
              </div>
              <div>
                <dt>Voice logging</dt>
                <dd>
                  Your <b>voice clip is sent to OpenAI Whisper</b> to transcribe. The text goes <b>through OpenRouter</b>{' '}
                  to an AI model that reads your set.
                </dd>
              </div>
              <div>
                <dt>This website</dt>
                <dd>
                  GitHub Pages hosts this site. Google Analytics 4 (GA4) gets usage events, such as page views and
                  button clicks. Never your email.
                </dd>
              </div>
              <div>
                <dt>Security and sale</dt>
                <dd>Encrypted in transit and at rest. We don’t sell your data.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="faq" data-section="faq" className="rule" aria-labelledby="h-faq">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">FAQ</p>
              <h2 id="h-faq">Straight answers</h2>
            </div>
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
                  <span className="badge badge--post">Planned · Post-beta</span> You name or pick the lift, then the
                  Watch counts the reps. It isn’t in the first beta.
                </dd>
              </div>
              <div>
                <dt>Will it detect which exercise I’m doing?</dt>
                <dd>No. You say or pick the lift. We’re not promising automatic exercise detection.</dd>
              </div>
              <div>
                <dt>When does it ship, and what will it cost?</dt>
                <dd>
                  There’s no date. We build the Watch beta if enough people want it, and this page is how we find out.
                  Pricing is undecided, with no lifetime or founding-member offers.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="join" className="join" aria-labelledby="h-join">
          <div className="wrap">
            <div>
              <p className="eyebrow">Waitlist</p>
              <h2 id="h-join">Join the Apple Watch waitlist</h2>
              <p className="lead">One email when the beta opens. No spam.</p>
              <ul className="promise">
                <li>Optional questions help us decide what to build first.</li>
                <li>Your answers aren’t a commitment to anything.</li>
              </ul>
            </div>
            <WaitlistForm variant={variant} formLocation="final" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
