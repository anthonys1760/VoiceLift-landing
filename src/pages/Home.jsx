import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HashLink, hashToSectionId } from '../components/HashLink'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import TestFlightCta from '../components/TestFlightCta'
import WaitlistForm from '../components/WaitlistForm'
import AssistantSection from '../components/AssistantSection'
import PhoneShot from '../components/PhoneShot'
import { WatchShot } from '../components/WatchConcept'
import { screens } from '../data/appScreens'
import { useTestFlightUrl } from '../lib/testflight'
import { getFeaturedPosts } from '../data/blogPosts'
import { track, trackLandingView } from '../lib/analytics'
import { deviceClass, landingVariant, readFirstTouch } from '../lib/attribution'

export default function Home() {
  const location = useLocation()
  const [variant, setVariant] = useState(landingVariant)
  const testFlightUrl = useTestFlightUrl()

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
      return top >= 0 && top < 220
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
    for (const name of [
      'familiar',
      'watch',
      'founder',
      'compare',
      'iphone',
      'assistant',
      'motra',
      'faq',
    ]) {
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
        Skip to join form
      </a>
      <SiteHeader />
      <main id="main">
        <header className="hero" id="top">
          <div className="hero-l">
            <p className="hero-eyebrow">
              <i aria-hidden="true" />
              Now in TestFlight for iPhone and Apple Watch
            </p>
            <h1 id="h1">
              Say the set.
              <br />
              <span>Skip the typing.</span>
            </h1>
            <p className="sub">
              VoiceLift is in TestFlight beta for iPhone and Apple Watch. Tap to log on your Apple Watch with your phone
              in the locker. Voice is optional: say the set, check it, and fix anything with one tap or the Digital Crown.
              Voice needs your phone nearby and a connection today.
            </p>
            <ul className="hero-cues">
              <li>
                <span className="pill">Voice is optional</span>
              </li>
              <li>
                <HashLink className="pill" hash="#assistant">
                  Works with your AI
                </HashLink>
              </li>
            </ul>
            {testFlightUrl ? (
              <div className="tf-hero-cta">
                <TestFlightCta className="btn" data-cta="hero" />
                <p className="fine tf-hero-or">Or email yourself the link.</p>
              </div>
            ) : null}
            <WaitlistForm variant={variant} formLocation="hero" location="hero" formId="hero-form" />
          </div>
          <div className="hero-r">
            <div className="hero-aura" aria-hidden="true">
              <span className="hero-aura__halo" />
              <span className="hero-aura__bloom" />
              <span className="hero-aura__drift" />
              <span className="hero-aura__rim" />
              <span className="hero-aura__floor" />
            </div>
            <div className="tele">
              <b>YOU SAY</b>
              <span>225 for 5</span>
            </div>
            <WatchShot
              src={screens.watchHome}
              videoSrc={screens.watchVoiceDemo}
              alt="VoiceLift Apple Watch voice logging demo"
            />
            <p className="cap">Say the set on Apple Watch. Check it, then log it.</p>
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
                  <p>&ldquo;It&apos;ll be counting down on phone but it won&apos;t always reflect on the watch&rdquo;</p>
                </blockquote>
              </li>
            </ul>
            <p className="lede close">
              VoiceLift is in TestFlight beta for that. Tap to log on your Watch with your phone in the locker. Sets save
              on the Watch and sync when you are back in range. Voice is optional when your phone is nearby. The iPhone
              app and the Apple Watch app are both in the beta.
            </p>
          </div>
        </section>

        <section id="watch" data-section="watch" aria-labelledby="h-watch">
          <div className="wrap">
            <p className="k">On your wrist</p>
            <h2 id="h-watch">Leave your phone in the locker.</h2>
            <p className="lede">
              Tap logging works from your wrist even when your iPhone is in the locker.
            </p>
            <div className="beats">
              <article className="beat">
                <span className="k">01 · Confirm or fix</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchConfirm}
                    alt="VoiceLift Apple Watch confirm screen showing Bench Press, 225 lb highlighted, 5 reps, 1 sets, and Log 225 × 5."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Check it, then log</h3>
                <p>Review weight, reps, and sets. Dial the Digital Crown if needed, then tap to log.</p>
              </article>
              <article className="beat">
                <span className="k">02 · Tap offline</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchTapLog}
                    alt="VoiceLift Apple Watch library showing search, filter, My Lifts, Bench Press 225 lb × 5, and Shoulder Press."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Pick a lift and tap</h3>
                <p>In a loud gym or with no signal, pick a lift from your library and tap through sets.</p>
              </article>
              <article className="beat">
                <span className="k">03 · Saved on your wrist</span>
                <div className="wz">
                  <WatchShot
                    src={screens.watchLoggedSets}
                    alt="VoiceLift Apple Watch logged sets showing Bench Press, Add Set, and set 1 as 5 × 225 lb with a check."
                    variant="beat"
                    loading="lazy"
                  />
                </div>
                <h3>Syncs when you are back</h3>
                <p>Every set saves on Apple Watch and syncs once your iPhone is back in range.</p>
              </article>
            </div>
            <div className="watch-extra">
              <WatchShot
                src={screens.watchRestTimer}
                alt="VoiceLift Apple Watch rest timer from the TestFlight beta: Bench Press rest at 3:56, Add Set, and set 1 as 8 x 185 lb."
                loading="lazy"
              />
              <p>After you log a set, rest counts down on the exercise page. Tap to adjust, or add another set.</p>
            </div>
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
            <p className="k">Plain comparison</p>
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
                    <span className="pill">TestFlight</span>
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
                  <th scope="row">No phone out between sets</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Tap to log on your Watch with your phone in the locker. Sets save on the Watch and sync when you
                    are back in range. Voice needs your phone and a connection today.
                  </td>
                  <td data-l="Motra">Yes, on Apple Watch (until Mar 2027)</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">Captures exact weight and exercise name by voice</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Yes: weight and lift name
                    <span className="sm">“Bench, 225 for 5”</span>
                  </td>
                  <td data-l="Motra">Motion detection of reps</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">
                    Several apps offer voice logging, few pair exact weights with Watch first tap fallback and bring
                    your own AI
                  </td>
                </tr>
                <tr>
                  <th scope="row">Rest timer on Watch</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Yes, in TestFlight
                  </td>
                  <td data-l="Motra">Rest notifications</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">Watch to iPhone sync</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Sets save on Apple Watch and sync once your iPhone is back in range.
                  </td>
                  <td data-l="Motra">Yes, on Apple Watch (until Mar 2027)</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">Apple Watch support past Mar 2027</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    Yes, in TestFlight
                  </td>
                  <td data-l="Motra">No: Motra tech moves into WHOOP, not Apple Watch</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Have Apple Watch apps</td>
                </tr>
                <tr>
                  <th scope="row">Motra CSV history import</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill plan">Planned, not built yet</span>
                  </td>
                  <td data-l="Motra">Export CSV: You → Settings → Export Workout Data</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Not applicable</td>
                </tr>
                <tr>
                  <th scope="row">Auto rep counting and exercise detection</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill plan">Planned · On the roadmap</span>
                  </td>
                  <td data-l="Motra">Yes, core feature</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app (Splyt Auto Reps)</td>
                </tr>
                <tr>
                  <th scope="row">AI reads your sets</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill">Yes, live today</span>
                  </td>
                  <td data-l="Motra">No</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Hevy and Fitbod offer AI connectors</td>
                </tr>
                <tr>
                  <th scope="row">AI drafts, creates, updates and undoes templates</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill">Yes, live today</span>
                    <span className="sm">Writing is off until you turn it on per app</span>
                  </td>
                  <td data-l="Motra">No</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Varies by app</td>
                </tr>
                <tr>
                  <th scope="row">AI logs or edits sets</th>
                  <td className="vl" data-l="VoiceLift on Watch">
                    <span className="pill plan">Building now</span>
                  </td>
                  <td data-l="Motra">No</td>
                  <td data-l="Other lifting apps (Hevy, Strong, etc.)">Hevy supports routine edits; most do not</td>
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

        <section id="iphone" data-section="iphone" aria-labelledby="h-iphone">
          <div className="wrap">
            <div className="ip-lock">
              <div>
                <span className="pill redesign">TestFlight beta</span>
                <h2 id="h-iphone">
                  The phone these sets
                  <br />
                  sync to.
                </h2>
                <p className="lede">
                  Workout home has Start Workout and Generate. Generate asks for equipment, duration, intensity, and
                  muscles, or Let Spotter choose your most recovered muscles. Saved Templates hold reusable routines you
                  build in the app or save from Spotter or a connected AI assistant. Trends Progress and Trends Stats
                  cover weekly time, volume, sets, reps, and total volume lifted. Watch sets sync when the iPhone is in
                  range.
                </p>
                <div className="sync">
                  <span className="pill">Watch sync in TestFlight</span>
                </div>
              </div>
              <div className="lockup">
                <div className="glow" aria-hidden="true" />
                <PhoneShot
                  className="iphone--lockup iphone--lockup-primary"
                  screen="iphone-workout"
                  src={screens.workoutHome}
                  alt="VoiceLift iPhone TestFlight beta, Workout home: Muscle Recovery ring with Hamstrings 6% Recovering, Start Workout and Generate, and My Week streak."
                />
                <PhoneShot
                  className="iphone--lockup iphone--lockup-secondary"
                  screen="iphone-trends"
                  src={screens.trendsProgress}
                  alt="VoiceLift iPhone TestFlight beta, Trends Progress: weekly bar chart with Time, Volume, Sets, and Reps toggles, plus Exercise Library."
                />
              </div>
            </div>
            <div className="three">
              <figure>
                <PhoneShot
                  screen="iphone-templates"
                  src={screens.savedTemplates}
                  alt="VoiceLift iPhone TestFlight beta, Saved Templates: search, Filter by Tag, All Muscle Groups, exercise illustrations, and duration pills."
                />
                <figcaption>
                  Saved Templates
                  <span>Reusable routines you build in the app or save from Spotter or a connected AI assistant.</span>
                </figcaption>
              </figure>
              <figure>
                <PhoneShot
                  screen="iphone-template-detail"
                  src={screens.templateDetail}
                  alt="VoiceLift iPhone TestFlight beta, Push Day Builder template: collapsed exercise rows, exercise art, Edit, and Start workout."
                />
                <figcaption>
                  Template
                  <span>Exercise list, set and rep targets, Edit, and one tap to start.</span>
                </figcaption>
              </figure>
              <figure>
                <PhoneShot
                  screen="iphone-stats"
                  src={screens.trendsStats}
                  alt="VoiceLift iPhone TestFlight beta, Trends Stats: Workouts, Time Logged, Sets, Reps, and Volume Lifted."
                />
                <figcaption>
                  Trends Stats
                  <span>Workouts, time logged, sets, reps, and volume lifted.</span>
                </figcaption>
              </figure>
            </div>
            <p className="src center">
              iPhone and Apple Watch shots from the TestFlight beta. Muscle diagram geometry from the MIT licensed
              react native body highlighter package.
            </p>
          </div>
        </section>

        <AssistantSection />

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
                <dt>What is Spotter?</dt>
                <dd>
                  Spotter is the AI training partner built into VoiceLift. Ask about form tips, what to work on next based
                  on recent workouts, progress, or breaking through a plateau. No extra setup. VoiceLift MCP is separate:
                  connect Claude, Grok Bot, or any OAuth 2.1 MCP client.
                </dd>
              </div>
              <div>
                <dt>Do I have to talk out loud?</dt>
                <dd>
                  No. Voice is optional. You can log every set by tap on your Apple Watch from your library. Use voice
                  whenever it suits you. Voice needs your phone nearby and a connection today.
                </dd>
              </div>
              <div>
                <dt>What if the AI gets it wrong?</dt>
                <dd>
                  You see the parsed set on your wrist before it saves, so a misheard number like 2:25 for 225 never lands
                  in your log. Change weight or reps with one tap or the Digital Crown, or skip voice and tap the set in.
                </dd>
              </div>
              <div>
                <dt>Will it work in a loud gym?</dt>
                <dd>
                  Voice can miss when the room is loud or your fingers are chalked up. Say a short phrase like
                  &ldquo;225 for 5,&rdquo; then one tap to confirm or fix. Tap logging is in the TestFlight beta because
                  voice will not be perfect.
                </dd>
              </div>
              <div>
                <dt>Is the Apple Watch app out yet?</dt>
                <dd>
                  Yes. The Apple Watch app is in the TestFlight beta with the iPhone app. Tap to log on your Watch with
                  your phone in the locker. Sets save on the Watch and sync when you are back in range. Voice needs your
                  phone and a connection today. We will publish which Watches and iPhones we support. There is no App
                  Store date.
                </dd>
              </div>
              <div>
                <dt>Can I keep my phone in the locker?</dt>
                <dd>
                  Tap to log on your Watch with your phone in the locker. Sets save on the Watch and sync when you are
                  back in range. Voice needs your phone and a connection today.
                </dd>
              </div>
              <div>
                <dt>Can I bring my Motra history?</dt>
                <dd>
                  Planned, not built yet. Export your workout data from Motra before it shuts down so you have it ready.
                </dd>
              </div>
              <div>
                <dt>What happens to my voice and my data?</dt>
                <dd>
                  Voice logging in the app is separate from this form. A voice clip is sent to OpenAI Whisper to transcribe,
                  and the text goes through OpenRouter to a model that reads the set. This form does not collect voice. We
                  don’t sell your data.{' '}
                  <Link to="/privacy">Read the privacy policy</Link>
                </dd>
              </div>
              <div>
                <dt>Will it count my reps automatically?</dt>
                <dd>
                  Not in the current beta. You say or confirm the reps today, and automatic rep counting is on the
                  roadmap.
                </dd>
              </div>
              <div>
                <dt>Will it detect which exercise I’m doing?</dt>
                <dd>
                  Not in the current beta. You say or pick the lift today, and automatic exercise detection is on the
                  roadmap.
                </dd>
              </div>
              <div>
                <dt>Can my AI create workout templates?</dt>
                <dd>
                  Yes. VoiceLift MCP write is now live. A connected AI assistant can draft, create, update and undo
                  workout templates. Ask it to draft a Push Day template, then open the app and review it. Undo works for
                  7 days, unless the template was edited since. It can&apos;t log or delete sets or change your history.
                  Writing is off for each app until you turn it on at{' '}
                  <a href="https://voicelift.app/oauth/consent">voicelift.app/oauth/consent</a>. It&apos;s tested: a
                  template an assistant saved showed up in the app.
                </dd>
              </div>
              <div>
                <dt>When does it ship, and what will it cost?</dt>
                <dd>
                  VoiceLift is in beta on TestFlight for iPhone and Apple Watch. There is no App Store date. The Watch app
                  is a native SwiftUI companion to the iPhone app. Request an invite by email. Joining is a vote, not a
                  purchase. Free during the TestFlight beta. The free beta includes up to 500 voice logs a month.
                  Longer term pricing is undecided, with no lifetime or founding member offers.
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
              <h2 id="h-join">Join the TestFlight beta.</h2>
              <p className="lede">
                {testFlightUrl
                  ? 'Open TestFlight for the iPhone app and the Apple Watch app, or leave your email and we will send the link.'
                  : 'Leave your email and we will send a TestFlight invite for the iPhone app and the Apple Watch app.'}
              </p>
              <p className="fine">Free during the TestFlight beta.</p>
              {testFlightUrl ? (
                <div className="tf-final-cta">
                  <TestFlightCta className="btn" data-cta="bottom" />
                  <p className="fine">Or email yourself the link.</p>
                </div>
              ) : null}
              <WaitlistForm variant={variant} formLocation="final" location="bottom" showPriority />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className="sticky" id="sticky">
        <div className="t">
          <b>Now on TestFlight</b>
          iPhone and Apple Watch.
        </div>
        <TestFlightCta className="btn" data-cta="sticky" />
      </div>
    </div>
  )
}
