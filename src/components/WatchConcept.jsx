function Bars() {
  const heights = ['0.5em', '0.9em', '1.3em', '0.8em', '1.2em', '0.6em', '0.4em']
  return (
    <span className="bars">
      {heights.map((height) => (
        <i key={height} style={{ height }} />
      ))}
    </span>
  )
}

function Case({ children }) {
  return (
    <>
      <span className="band band--t" />
      <span className="band band--b" />
      <span className="crown" />
      <span className="side" />
      <div className="case" />
      <div className="screen" aria-hidden="true">
        {children}
      </div>
    </>
  )
}

const SCREENS = {
  say: {
    label:
      'Concept preview of an Apple Watch screen: you say 225 for 5 and the watch shows Bench Press, 225 pounds for 5 reps, with Edit and Log set buttons.',
    body: (
      <>
        <div className="s-top">
          <span className="app">VoiceLift</span>
          <span className="time">10:09</span>
        </div>
        <div className="s-heard">
          <Bars />
          Heard
        </div>
        <div className="s-say">“225 for 5”</div>
        <div className="s-card">
          <div className="lift">Bench Press</div>
          <div className="vol">
            225<small>lb ×</small>5
          </div>
        </div>
        <div className="s-btns">
          <span className="s-btn">Edit</span>
          <span className="s-btn s-btn--go">Log set</span>
        </div>
      </>
    ),
  },
  rest: {
    label: 'Concept preview of an Apple Watch screen: a rest timer ring reading 1:30 with a Next set button.',
    body: (
      <>
        <div className="s-top">
          <span className="app">Rest</span>
          <span className="time">10:11</span>
        </div>
        <div className="ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" fill="none" stroke="#2c2c2e" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="#e8ff47"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="276.5"
              strokeDashoffset="0"
            />
          </svg>
          <div className="num">
            <b>1:30</b>
            <span>Set 1 logged</span>
          </div>
        </div>
        <div className="s-foot">
          <div className="s-next">
            Next: <b>Set 2</b>
          </div>
          <div className="s-btns">
            <span className="s-btn s-btn--go">Next set</span>
          </div>
        </div>
      </>
    ),
  },
  summary: {
    label:
      'Concept preview of an Apple Watch screen: Bench Press, 3 sets of 225 pounds for 5, saved to Apple Health.',
    body: (
      <>
        <div className="s-top">
          <span className="app">Summary</span>
          <span className="time">10:19</span>
        </div>
        <div className="s-title">
          Bench Press<small>3 sets</small>
        </div>
        <div className="s-rows">
          <div>
            225 lb<em>× 5</em>
          </div>
          <div>
            225 lb<em>× 5</em>
          </div>
          <div>
            225 lb<em>× 5</em>
          </div>
        </div>
        <div className="s-health">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#ff375f"
              d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2.1 0 3.4 1.1 4.2 2.3L12 10l1.8-2.7C14.6 6.1 15.9 5 18 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z"
            />
          </svg>
          <span>Saved to Health</span>
        </div>
      </>
    ),
  },
}

export default function WatchConcept({ screen, hero = false }) {
  const spec = SCREENS[screen]
  return (
    <div className={hero ? 'watch watch--hero' : 'watch'} role="img" aria-label={spec.label}>
      <Case>{spec.body}</Case>
    </div>
  )
}
