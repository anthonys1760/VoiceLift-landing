import { useEffect, useRef, useState } from 'react'
import PhoneShot from './PhoneShot'
import { screens } from '../data/appScreens'

export const IPHONE_SHOTS = [
  {
    id: 'workout',
    screen: 'iphone-workout',
    img: screens.workoutHome,
    tab: 'Workout',
    title: 'Workout home',
    desc: 'Muscle Recovery ring, Start Workout, and Generate with Spotter.',
    alt: 'VoiceLift iPhone TestFlight beta, Workout home: Muscle Recovery ring with Hamstrings 6% Recovering, Start Workout and Generate, and My Week streak.',
  },
  {
    id: 'progress',
    screen: 'iphone-trends',
    img: screens.trendsProgress,
    tab: 'Progress',
    title: 'Trends Progress',
    desc: 'Weekly time, volume, sets, and reps in one chart.',
    alt: 'VoiceLift iPhone TestFlight beta, Trends Progress: weekly bar chart with Time, Volume, Sets, and Reps toggles, plus Exercise Library.',
  },
  {
    id: 'templates',
    screen: 'iphone-templates',
    img: screens.savedTemplates,
    tab: 'Templates',
    title: 'Saved Templates',
    desc: 'Reusable routines you build or save from Spotter or a connected AI assistant.',
    alt: 'VoiceLift iPhone TestFlight beta, Saved Templates: search, Filter by Tag, All Muscle Groups, exercise illustrations, and duration pills.',
  },
  {
    id: 'builder',
    screen: 'iphone-template-detail',
    img: screens.templateDetail,
    tab: 'Builder',
    title: 'Template builder',
    desc: 'Exercise list, set and rep targets, Edit, and one tap to start.',
    alt: 'VoiceLift iPhone TestFlight beta, Push Day Builder template: collapsed exercise rows, exercise art, Edit, and Start workout.',
  },
  {
    id: 'recovery',
    screen: 'iphone-recovery',
    img: screens.muscleRecovery,
    tab: 'Recovery',
    title: 'Muscle Recovery',
    desc: 'Front and back mannequin shows fresh, recovering, and fatigued muscles so you know what to train next.',
    alt: 'VoiceLift iPhone TestFlight beta, Muscle Recovery: front and back mannequin, Fresh Muscles 6, Recovering Muscles 8, and Fatigued Recovering Fresh status legend.',
  },
]

function padIndex(index) {
  return String(index + 1).padStart(2, '0')
}

function desktopLayout() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
}

export default function IphoneSpotlight() {
  const [active, setActive] = useState(0)
  const railRefs = useRef([])
  const pillRefs = useRef([])
  const touchX = useRef(null)
  const current = IPHONE_SHOTS[active]

  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => window.setTimeout(cb, 400))
    const cancel = window.cancelIdleCallback || window.clearTimeout
    const id = idle(() => {
      IPHONE_SHOTS.forEach((shot) => {
        const img = new Image()
        img.src = shot.img
      })
    })
    return () => cancel(id)
  }, [])

  function focusTab(index) {
    const refs = desktopLayout() ? railRefs : pillRefs
    refs.current[index]?.focus()
  }

  function select(index, { focus } = {}) {
    const next = Math.max(0, Math.min(IPHONE_SHOTS.length - 1, index))
    setActive(next)
    if (focus) focusTab(next)
  }

  function onTabKeyDown(event) {
    const last = IPHONE_SHOTS.length - 1
    let next = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = active === last ? 0 : active + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = active === 0 ? last : active - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    select(next, { focus: true })
  }

  function onTouchStart(event) {
    touchX.current = event.changedTouches[0].clientX
  }

  function onTouchEnd(event) {
    if (touchX.current == null) return
    const dx = event.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 48) return
    if (dx < 0) select(active + 1)
    else select(active - 1)
  }

  return (
    <section id="iphone" data-section="iphone" aria-labelledby="h-iphone">
      <div className="wrap">
        <div className="ip-spot">
          <div className="ip-copy">
            <div className="ip-kicker">
              <span className="pill redesign">TestFlight beta</span>
              <span className="pill">Watch sync in TestFlight</span>
            </div>
            <h2 id="h-iphone">
              The phone these sets
              <br />
              sync to.
            </h2>
            <p className="lede">
              Everything you log on Apple Watch lands here. Start or generate a workout, keep reusable templates, and
              track your weekly trends.
            </p>

            <div
              className="ip-rail"
              role="tablist"
              aria-label="iPhone screens"
              aria-orientation="vertical"
              onKeyDown={onTabKeyDown}
            >
              {IPHONE_SHOTS.map((shot, index) => {
                const selected = index === active
                return (
                  <button
                    key={shot.id}
                    type="button"
                    role="tab"
                    id={`ip-tab-rail-${shot.id}`}
                    ref={(el) => {
                      railRefs.current[index] = el
                    }}
                    aria-selected={selected}
                    aria-controls="ip-panel"
                    tabIndex={selected ? 0 : -1}
                    className={selected ? 'is-on' : undefined}
                    onClick={() => select(index)}
                  >
                    <span className="ip-num">{padIndex(index)}</span>
                    <span className="ip-rail-copy">
                      <span className="ip-title">{shot.title}</span>
                      <span className="ip-desc">{shot.desc}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div
              className="ip-tabs"
              role="tablist"
              aria-label="iPhone screens"
              onKeyDown={onTabKeyDown}
            >
              {IPHONE_SHOTS.map((shot, index) => {
                const selected = index === active
                return (
                  <button
                    key={shot.id}
                    type="button"
                    role="tab"
                    id={`ip-tab-pill-${shot.id}`}
                    ref={(el) => {
                      pillRefs.current[index] = el
                    }}
                    aria-selected={selected}
                    aria-controls="ip-panel"
                    tabIndex={selected ? 0 : -1}
                    className={selected ? 'is-on' : undefined}
                    onClick={() => select(index)}
                  >
                    {shot.tab}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="ip-art">
            <div className="ip-glow" aria-hidden="true" />
            <div
              className="ip-stage"
              role="tabpanel"
              id="ip-panel"
              aria-labelledby={`ip-tab-rail-${current.id} ip-tab-pill-${current.id}`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {IPHONE_SHOTS.map((shot, index) => (
                <PhoneShot
                  key={shot.id}
                  frameless
                  className={index === active ? 'is-on' : undefined}
                  screen={shot.screen}
                  src={shot.img}
                  alt={shot.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              ))}
            </div>
            <div className="ip-caption">
              <strong>{current.title}</strong>
              <span>{current.desc}</span>
            </div>
            <div className="ip-dots" role="group" aria-label="iPhone screen pages">
              {IPHONE_SHOTS.map((shot, index) => (
                <button
                  key={shot.id}
                  type="button"
                  aria-label={shot.title}
                  aria-current={index === active ? 'true' : undefined}
                  onClick={() => select(index)}
                />
              ))}
            </div>
          </div>
        </div>
        <p className="src center">
          iPhone and Apple Watch shots from the TestFlight beta. Muscle diagram geometry from the MIT licensed react
          native body highlighter package.
        </p>
      </div>
    </section>
  )
}
