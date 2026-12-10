import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { hashToSectionId } from '../components/HashLink'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import WaitlistForm from '../components/WaitlistForm'
import { WatchShot } from '../components/WatchConcept'
import { PHONE_H, PHONE_W, screens } from '../data/appScreens'
import { getFeaturedPosts } from '../data/blogPosts'
import { track, trackLandingView } from '../lib/analytics'
import { deviceClass, landingVariant, readFirstTouch } from '../lib/attribution'

export default function Home() {
  const location = useLocation()
  const [variant, setVariant] = useState(landingVariant)

  useEffect(() => {
    const sync = () => setVariant(landingVariant())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    const id = hashToSectionId(location.hash)
    if (!id) return undefined
    const previous = window.history.scrollRestoration
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    let cancelled = false
    const started = Date.now()
    const scroll = () => {
      const el = document.getElementById(id)
      if (!el || cancelled) return true
      el.scrollIntoView()
      const top = el.getBoundingClientRect().top
      return top >= 0 && top < 160
    }
    const tick = () => {
      if (cancelled) return
      if (scroll() || Date.now() - started > 1500) return
      window.requestAnimationFrame(tick)
    }
    tick()
    const timer = window.setTimeout(tick, 50)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if ('scrollRestoration' in window.history) window.history.scrollRestoration = previous
    }
  }, [location.hash, location.pathname])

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
    for (const name of ['familiar', 'founder', 'compare', 'watch', 'iphone', 'motra', 'faq']) {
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
              Now in TestFlight beta · Watch app in the works
            </p>
            <h1 id="h1">
              Say the set.
              <br />
              <span>Skip the typing.</span>
            </h1>
            <p className="sub">
              VoiceLift is in TestFlight beta. Speak the lift, the weight, and the reps. A normal set should be one line
              out loud, and you only tap if something is wrong. The Watch app is in the works.
            </p>
            <WaitlistForm variant={variant} formLocation="hero" location="hero" formId="hero-form" />
          </div>
          <div className="hero-r">
            <div className="tele">
              <b>YOU SAY</b>
              <span>225 for 5</span>
            </div>
            <WatchShot
              src={screens.watchHome}
              alt="Apple Watch preview, in development: VoiceLift home with workouts this week, Start, and a mic control."
            />
            <p className="cap">Apple Watch preview, in development.</p>
          </div>
          <div className="strip" aria-label="What’s in development">
            <div className="wrap">
              <div className="it">
                Voice + weight &amp; reps
                <span className="pill">In development</span>
              </div>
              <div className="it">
                Rest timer &amp; haptics
                <span className="pill">In development</span>
              </div>
            </div>
          </div>
        </header>

        <section id="familiar" data-section="familiar" aria-labelledby="h-familiar">
          <div className="wrap">
            <h2 id="h-familiar">Sound familiar?</h2>
            <p className="lede">These are things lifters told us, in their words.</p>
            <ul className="quotes">
              <li>
                <blockquote className="quote">
                  <p>&ldquo;Typing in every set during rest pulls me out of the session.&rdquo;</p>
                </blockquote>
              </li>
              <li>
                <blockquote className="quote">
                  <p>&ldquo;If it still requires picking up the phone after every set, it won&apos;t cross the line.&rdquo;</p>
                </blockquote>
              </li>
              <li>
                <blockquote className="quote">
                  <p>&ldquo;It isn&apos;t possible to add the weight of the set directly on AW, just on the phone app.&rdquo;</p>
                </blockquote>
              </li>
              <li>
                <blockquote className="quote">
                  <p>&ldquo;Lifting straps and chalk make the screen tap even worse.&rdquo;</p>
                </blockquote>
              </li>
              <li>
                <blockquote className="quote">
                  <p>&ldquo;The rest timer is counting down on the phone but it won&apos;t always reflect on the watch.&rdquo;</p>
                </blockquote>
              </li>
            </ul>
            <p className="lede close">
              VoiceLift is in TestFlight beta for that. You say the set. You confirm or fix with one tap. You should not
              need the phone in your hand between sets. The Apple Watch app is in the works.
            </p>
          </div>
        </section>

        <section id="founder" data-section="founder" aria-labelledby="h-founder">
          <div className="wrap">
            <h2 id="h-founder">Why I&apos;m building this</h2>
            <p className="lede">
              I&apos;ve logged 586 workouts in Motra since Feb 2024, mostly legs and pull days built around squats, RDLs, and
              weighted pull ups. Motra often didn&apos;t know the weight on the bar and sometimes labeled the lift wrong, so I
              fixed sets by hand after almost every session. VoiceLift is the fix I wanted: say the set, and fix it with one
              tap if it&apos;s wrong.
            </p>
            <p className="sig">Anthony, founder</p>
          </div>
        </section>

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
                    In the works: weight and lift name
                    <span className="sm">“Bench, 225 for 5”</span>
                  </td>
                  <td data-l="Motra">Motion detection of reps</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Some offer voice logging (Splyt)</td>
                </tr>
                <tr>
                  <th scope="row">No phone out between sets</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Watch app in the works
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
              Say &ldquo;225 for 5.&rdquo; One tap to fix.
            </h2>
            <p className="lede">
              Every Watch screen below is a preview. The Apple Watch app is in development, not software you can install.
            </p>
            <div className="beats">
              <article className="beat">
                <span className="k">01 · Start</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchHome}
                    alt="Apple Watch preview, in development: weekly workout bars, Start, and a mic control."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Start on the wrist</h3>
                <p>
                  Apple Watch preview, in development. Start a session from the watch. Voice logging on Watch is still in
                  the works.
                </p>
              </article>
              <article className="beat">
                <span className="k">02 · Rest timer</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchControls}
                    alt="Apple Watch preview, in development: Controls with Add, a Rest 0:30 button, Today, and Settings."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Rest, with a haptic</h3>
                <p>The timer starts when the set is logged and taps your wrist when it’s time to go again.</p>
              </article>
              <article className="beat">
                <span className="k">03 · Recovery</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchRecovery}
                    alt="Apple Watch preview, in development: Recovery list of muscle groups with freshness percentages."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Recovery on the wrist</h3>
                <p>Apple Watch preview, in development. See which muscle groups are still fresh.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="iphone" data-section="iphone" aria-labelledby="h-iphone">
          <div className="wrap">
            <div className="ip-lock">
              <div>
                <span className="pill redesign">TestFlight beta</span>
                <h2 id="h-iphone">
                  The phone these sets
                  <br />
                  will sync to.
                </h2>
                <p className="lede">
                  Workout home with Tap or Hold to Speak, the exercise library, then your feed. Watch sync is in
                  development.
                </p>
                <div className="sync">
                  <span className="pill">Watch sync · In development</span>
                  <span className="pill plan">Watch preview</span>
                </div>
              </div>
              <div className="lockup">
                <div className="glow" aria-hidden="true" />
                <img
                  className="ph"
                  data-screen="iphone-trends"
                  src={screens.trendsMuscleGroups}
                  width={PHONE_W}
                  height={PHONE_H}
                  alt="VoiceLift iPhone TestFlight beta, Trends: muscle-group radar for the last 7 days."
                  loading="lazy"
                  decoding="async"
                />
                <WatchShot
                  src={screens.watchRecovery}
                  alt="Apple Watch preview, in development: Recovery muscle-group bars."
                  loading="lazy"
                />
              </div>
            </div>
            <div className="three">
              <figure>
                <div className="phone-shot">
                  <img
                    data-screen="iphone-workout"
                    src={screens.workoutHome}
                    width={PHONE_W}
                    height={PHONE_H}
                    alt="VoiceLift iPhone TestFlight beta, Workout home: recovery ring and Tap or Hold to Speak."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  Workout
                  <span>Tap or Hold to Speak, plus recovery.</span>
                </figcaption>
              </figure>
              <figure>
                <div className="phone-shot">
                  <img
                    data-screen="iphone-library"
                    src={screens.exerciseLibrary}
                    width={PHONE_W}
                    height={PHONE_H}
                    alt="VoiceLift iPhone TestFlight beta, Exercise Library: search and filter by muscle or equipment."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  Exercise library
                  <span>Search lifts by muscle or equipment.</span>
                </figcaption>
              </figure>
              <figure>
                <div className="phone-shot">
                  <img
                    data-screen="iphone-feed"
                    src={screens.feed}
                    width={PHONE_W}
                    height={PHONE_H}
                    alt="VoiceLift iPhone TestFlight beta, Feed: logged walk and upper-body session with muscle maps."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  Feed
                  <span>Sessions, volume, and muscles worked.</span>
                </figcaption>
              </figure>
            </div>
            <p className="src center">
              iPhone screens from the TestFlight beta. Apple Watch shots are a preview, in development. Muscle diagram
              geometry: react-native-body-highlighter (MIT).
            </p>
          </div>
        </section>

        <section id="motra" data-section="motra" aria-labelledby="h-motra">
          <div className="wrap">
            <p className="k">If you use Motra</p>
            <h2 id="h-motra">Stay on Apple Watch when Motra leaves.</h2>
            <p className="lede">
              Motra stops selling and renewing subs on Jan 1, 2027, and leaves the App Store on Mar 31, 2027. The WHOOP
              version needs a WHOOP band and a membership. It will not be on Apple Watch. Your workout history is still yours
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
                <dt>Will it work in a loud gym?</dt>
                <dd>
                  Voice can miss when the room is loud or your fingers are chalked up. The idea is a short phrase like
                  &ldquo;225 for 5,&rdquo; then one tap to confirm or fix. A tap fallback is part of the design because voice
                  will not be perfect.
                </dd>
              </div>
              <div>
                <dt>Is the Apple Watch app out yet?</dt>
                <dd>
                  Not yet. It is in the works. Sets are meant to save on the Watch and sync when your phone is back in range.
                  Turning speech into a set still needs your phone and an internet connection. We will publish which Watches
                  and iPhones we support.
                </dd>
              </div>
              <div>
                <dt>Can I bring my Motra history?</dt>
                <dd>
                  Import is planned, not built yet. Export your workout data from Motra before it shuts down so you have it
                  ready.
                </dd>
              </div>
              <div>
                <dt>What happens to my voice and my data?</dt>
                <dd>
                  Voice logging in the app is separate, and it is still in development. When that ships, a voice clip is sent
                  to OpenAI Whisper to transcribe, and the text goes through OpenRouter to a model that reads the set. This
                  waitlist does not collect voice. We don’t sell your data.{' '}
                  <Link to="/privacy">Read the privacy policy</Link>
                </dd>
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
                  VoiceLift is in beta on TestFlight. There is no App Store date. The Apple Watch app is in the works as a
                  native SwiftUI companion to the iPhone app. Join the waitlist for beta access. Joining is a vote, not a
                  purchase. The free beta includes up to 500 voice logs a month. Longer-term pricing is undecided, with no
                  lifetime or founding-member offers.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="from-blog" aria-labelledby="h-blog">
          <div className="wrap">
            <p className="k">Blog</p>
            <h2 id="h-blog">From the blog</h2>
            <ul className="blog-teasers">
              {getFeaturedPosts(3).map((post) => (
                <li key={post.slug}>
                  <Link className="blog-teaser" to={`/blog/${post.slug}`}>
                    <h3>{post.title}</h3>
                    <time dateTime={post.date}>{post.date}</time>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="blog-all" to="/blog">
              See all posts
            </Link>
          </div>
        </section>

        <section id="waitlist" aria-labelledby="h-join">
          <div className="wrap">
            <div className="wl">
              <p className="k">Early access</p>
              <h2 id="h-join">Join the Apple Watch waitlist.</h2>
              <p className="lede">
                Join the waitlist for beta access. The Apple Watch app is still in the works.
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
          Join the waitlist
        </a>
      </div>
    </div>
  )
}
