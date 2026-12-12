import { useEffect, useRef } from 'react'

function Bars() {
  const heights = [8, 16, 11, 18, 9]
  return (
    <i>
      {heights.map((height) => (
        <u key={height} style={{ height }} />
      ))}
    </i>
  )
}

const SCREENS = {
  say: {
    label: 'VoiceLift on Apple Watch. You say 225 for 5 and it shows Bench Press, 225 pounds for 5 reps, with Edit and Log set.',
    body: (
      <>
        <div className="top">
          <b>VoiceLift</b>
          <span>10:09</span>
        </div>
        <div className="scr-mid">
          <div className="heard">
            <Bars />
            HEARD
          </div>
          <div className="q">“225 for 5”</div>
          <div className="wcard">
            <small>Bench Press</small>
            <div className="n">
              225<em>lb</em>× 5
            </div>
          </div>
        </div>
        <div className="act">
          <span>Edit</span>
          <span className="p">Log set</span>
        </div>
      </>
    ),
  },
  rest: {
    label: 'Apple Watch rest timer from the TestFlight beta, reading 1:30, set 1 logged, next set 2.',
    body: (
      <>
        <div className="top">
          <b>Rest</b>
          <span>10:11</span>
        </div>
        <div className="ring">
          <b>1:30</b>
          <small>Set 1 logged</small>
        </div>
        <div className="heard heard--next">Next: Set 2</div>
        <div className="act">
          <span className="p">Next set</span>
        </div>
      </>
    ),
  },
  summary: {
    label: 'Apple Watch summary from the TestFlight beta: Bench Press, three sets, saved to Apple Health.',
    body: (
      <>
        <div className="top">
          <b>Summary</b>
          <span>10:19</span>
        </div>
        <div className="q q--summary">Bench Press</div>
        <div className="sumrow">
          225 lb<em>× 5</em>
        </div>
        <div className="sumrow">
          225 lb<em>× 5</em>
        </div>
        <div className="sumrow">
          225 lb<em>× 4</em>
        </div>
        <div className="health">
          <i />
          Saved to Apple Health
        </div>
      </>
    ),
  },
}

function WatchScreenVideo({ src, poster, label }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (media.matches) {
        video.pause()
        video.currentTime = 0
      } else {
        video.play().catch(() => {})
      }
    }

    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      width={416}
      height={496}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-label={label}
      data-screen="watch-voice-demo"
    />
  )
}

function WatchChrome({ children, photo = false, 'aria-hidden': ariaHidden }) {
  return (
    <div className="watch-chrome" aria-hidden={ariaHidden || undefined}>
      <div className="band t" aria-hidden="true" />
      <div className="band b" aria-hidden="true" />
      <div className="case">
        <div className="crown" aria-hidden="true" />
        <div className="sidebtn" aria-hidden="true" />
        <div className={photo ? 'scr scr--photo' : 'scr'}>{children}</div>
      </div>
    </div>
  )
}

export default function WatchConcept({ screen = 'say', variant = '' }) {
  const spec = SCREENS[screen]
  const className = variant === 'beat' ? 'watch watch--beat' : 'watch'
  return (
    <div className={className}>
      <p className="sr-only">{spec.label}</p>
      <div className="watch-fit">
        <WatchChrome aria-hidden="true">{spec.body}</WatchChrome>
      </div>
    </div>
  )
}

export function WatchShot({ src, alt, variant = '', loading, videoSrc }) {
  const className = variant === 'beat' ? 'watch watch--beat' : 'watch'
  return (
    <div className={className}>
      <div className="watch-fit">
        <WatchChrome photo>
          {videoSrc ? (
            <WatchScreenVideo src={videoSrc} poster={src} label={alt} />
          ) : (
            <img
              src={src}
              width={416}
              height={496}
              alt={alt}
              loading={loading}
              decoding="async"
            />
          )}
        </WatchChrome>
      </div>
    </div>
  )
}
