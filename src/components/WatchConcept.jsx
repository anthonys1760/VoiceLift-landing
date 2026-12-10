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
    label: 'Watch preview of an Apple Watch screen. You say 225 for 5 and it shows Bench Press, 225 pounds for 5 reps, with Edit and Log set.',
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
    label: 'Watch preview of an Apple Watch rest timer reading 1:30, set 1 logged, next set 2.',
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
    label: 'Watch preview of an Apple Watch summary: Bench Press, three sets, saved to Apple Health.',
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
        <div className="badge">
          <span>Watch preview</span>
        </div>
        <WatchChrome aria-hidden="true">{spec.body}</WatchChrome>
      </div>
    </div>
  )
}

const WATCH_W = 416
const WATCH_H = 496

export function WatchShot({ src, alt, variant = '', loading }) {
  const className = variant === 'beat' ? 'watch watch--beat' : 'watch'
  return (
    <div className={className}>
      <div className="watch-fit">
        <div className="badge">
          <span>Watch preview</span>
        </div>
        <WatchChrome photo>
          <img
            src={src}
            width={WATCH_W}
            height={WATCH_H}
            alt={alt}
            loading={loading}
            decoding="async"
          />
        </WatchChrome>
      </div>
    </div>
  )
}
