import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter";

const NAV_LINKS = ["Features", "How It Works", "Roadmap", "FAQ"];

const FEATURES = [
  {
    icon: "🎙️",
    title: "Just Say It",
    desc: 'Say "3 sets of bench at 185, last set was tough" and it\'s logged. Or type it—whatever fits the moment. Voice first, text always available.',
  },
  {
    icon: "🧠",
    title: "AI That Lifts",
    desc: "Understands gym slang, partial reps, supersets, and ambiguous sets. It thinks like a lifter.",
  },
  {
    icon: "📈",
    title: "Auto-Progress Tracking",
    desc: "Visualizes your PRs, volume trends, and weak points – without you lifting a finger to set it up.",
  },
  {
    icon: "⌨️",
    title: "Voice or Text, Your Call",
    desc: "Prefer to type? You can. VoiceLift is voice-first but never voice-only. Log however you want—no judgment, no friction.",
  },
];

const STEPS = [
  { num: "01", label: "Open the app", detail: "Tap once. That's the hardest part.", tag: null },
  { num: "02", label: "Say your set", detail: '"Hit 225 on squat for 5, felt easy."', tag: null },
  { num: "03", label: "Done", detail: "It's logged, tracked, and ready for next time.", tag: null },
  { num: "04", label: 'Say "Hey VoiceLift"', detail: "Skip the tap entirely. Wake the app with your voice and log hands-free, mid-session. Coming soon.", tag: "Coming Soon" },
];

const WATCH_PRIORITIES = [
  { id: "auto-rep", label: "Auto-rep detection" },
  { id: "watch-voice", label: "Watch voice logging" },
  { id: "motra-import", label: "Motra history import" },
];

const PROBLEMS = [
  { icon: "⏱️", title: "Logging Between Sets Sucks", desc: "Put down the bar, fumble with your phone, type in a form. By the time you're done, your rest is over." },
  { icon: "😤", title: "Apps Don't Understand Lifters", desc: "\"Did you mean Bench Press?\" No, I said bench. Most apps are built by people who don't lift." },
  { icon: "📉", title: "You Skip Tracking When It's Hard", desc: "Supersets, partials, drop sets—too annoying to log. So you don't. Data dies." },
];

const PRICING = [
  {
    name: "Free",
    price: "Forever",
    features: ["10 voice logs/month", "Basic exercise tracking", "30-day history"],
    cta: "Get Started",
  },
  {
    name: "Pro",
    price: "$9.99/mo",
    sub: "or $79.99/yr — save 33%",
    features: ["Unlimited voice logging", "Unlimited history", "PR tracking & alerts", "Volume analytics", "AI insights", "Priority support"],
    cta: "Upgrade",
    highlight: true,
  },
  {
    name: "Founding Member",
    price: "$69.99",
    features: ["Lifetime Pro access", "Early adopter badge", "Direct input on roadmap"],
    cta: "Join (500 slots)",
  },
];

const FAQS = [
  {
    q: "What if the AI gets it wrong?",
    a: "You get a confirmation screen to edit before it saves. Takes 2 seconds. If it's way off, just re-record.",
  },
  {
    q: "Is my data private?",
    a: "Your workouts are yours. Workout logs stay private and are never sold. We make money from subscriptions, not data.",
  },
  {
    q: "Do I need internet to log?",
    a: "You need it to record (to hit Whisper API). But we're working on offline mode—voice data queued and synced when you're back online.",
  },
  {
    q: "What if I don't say all the details?",
    a: "The AI asks for clarification. E.g. if you say '225 bench' but no reps, it asks. Helps you log complete data.",
  },
  {
    q: "Can I use it without the app?",
    a: "Not yet. We're exploring web version, but the phone app is where the magic is—always in your pocket.",
  },
  {
    q: "Will you sell to a big fitness company?",
    a: "No. We're indie, bootstrapped, and staying that way. Your data and experience are sacred.",
  },
  {
    q: "What is wake-word triggering and when is it coming?",
    a: 'Wake-word triggering lets you say "Hey VoiceLift" to open the app and start logging without touching your phone. It\'s our top-priority feature after launch. Early access members will get it first.',
  },
  {
    q: "Do I have to use my voice? What if I'm in a loud gym or don't want to speak?",
    a: "Voice is the default, but typing always works. Tap the keyboard icon on any log screen and type your set exactly as you'd say it—the AI processes it the same way. Loud gym, headphones in, crowded space—whatever the situation, you're covered.",
  },
  {
    q: "Is VoiceLift on Apple Watch today?",
    a: "Not yet — it is not live on the App Store. We're building Apple Watch auto-rep detection, watch voice logging, and Motra CSV history import. Join the beta waitlist to get it first.",
  },
];

const MOTRA_POINTS = [
  {
    title: "Apple Watch auto-rep detection",
    desc: "Coming to Apple Watch: auto-rep detection from the wrist — no $199+/yr WHOOP band or membership required.",
  },
  {
    title: "Hands-free voice logging",
    desc: 'Say "leg press, 4 plates, 3 sets of 12" and it\'s logged. The weight is in the sentence. For machines and isolation work where wrist auto-detection misses, just speak the lift, weight, reps, and sets.',
  },
  {
    title: "Bring your Motra history",
    desc: "Import your Motra workout history via CSV export (You → Settings → Export Workout Data in Motra) before Motra stops renewals Jan 1, 2027 and leaves the App Store Mar 31, 2027.",
  },
];

const ROADMAP = [
  { icon: "🗣️", title: "Wake-Word Triggering", desc: "Say 'Hey VoiceLift' to log hands-free, mid-session.", status: "coming-soon" },
  { icon: "📱", title: "Web App", desc: "Full web experience for logging from any device.", status: "coming-soon" },
  { icon: "⌚", title: "Apple Watch Auto-Rep + Voice", desc: "Coming to Apple Watch — not live on the App Store yet. Auto-rep detection, watch voice logging, and Motra CSV import. Join the beta waitlist.", status: "coming-soon" },
  { icon: "❤️", title: "Apple Health Sync", desc: "Automatically sync workouts, sets, and volume to Apple Health.", status: "coming-soon" },
  { icon: "⚡", title: "Offline Mode", desc: "Log without internet. Sync when you're back online.", status: "planned" },
  { icon: "📊", title: "Advanced Analytics", desc: "AI-powered insights on your training patterns and peaks.", status: "planned" },
  { icon: "👥", title: "Social Sharing", desc: "Share PRs and training achievements with friends.", status: "planned" },
  { icon: "⚙️", title: "Custom Movements", desc: "Create custom exercises and tracking parameters.", status: "planned" },
];

function useInView(threshold) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
}

function WatchMockup({ compact = false }) {
  return (
    <div className={compact ? "watch-stage watch-stage--compact" : "watch-stage"} aria-hidden="true">
      <div className="watch-band watch-band--top" />
      <div className="watch-case">
        <div className="watch-crown" />
        <div className="watch-btn" />
        <div className="watch-screen">
          <div className="watch-status">
            <span className="pulse-dot">●</span> Auto-detect
          </div>
          <p className="watch-exercise">Bench Press</p>
          <p className="watch-weight">225 lb</p>
          <p className="watch-count">8</p>
          <p className="watch-count-label">reps</p>
          <div className="watch-wave">
            <span /><span /><span /><span /><span /><span /><span />
          </div>
          <p className="watch-voice">Voice ready</p>
          <p className="watch-caption">Bench Press · 225 lb · 8 reps · Auto-detect</p>
        </div>
      </div>
      <div className="watch-band watch-band--bottom" />
    </div>
  );
}

function WatchPriorityPills({ value, onChange, name }) {
  return (
    <div className="priority-field">
      <p className="priority-label" id={`${name}-label`}>
        What do you want most on Apple Watch? (optional)
      </p>
      <div className="priority-pills" role="group" aria-labelledby={`${name}-label`}>
        {WATCH_PRIORITIES.map((option) => {
          const selected = value === option.label;
          return (
            <button
              key={option.id}
              type="button"
              className={selected ? "priority-pill selected" : "priority-pill"}
              aria-pressed={selected}
              onClick={() => onChange(selected ? "" : option.label)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const CSS = [
  ":root { --bg: #0A0A0A; --text: #F5F5F5; --muted: #999; --border: #222; --card: #1a1a1a; --lime: #e8ff47; --black: #0A0A0A; --font-display: 'Inter', system-ui; --font-body: 'Inter', system-ui; }",
  "* { margin: 0; padding: 0; box-sizing: border-box; }",
  "html { scroll-behavior: smooth; overflow-x: clip; }",
  "body { background: var(--bg); color: var(--text); font-family: var(--font-body); line-height: 1.6; overflow-x: clip; }",
  "a { color: inherit; text-decoration: none; }",
  "button { font-family: inherit; }",
  "nav { display: flex; align-items: center; justify-content: space-between; padding: 0px 40px; background: transparent; transition: all 0.3s; position: fixed; width: 100%; top: 0; left: 0; right: 0; z-index: 1000; }",
  "nav.scrolled { background: rgba(10,10,10,0.8); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }",
  ".logo { display: inline-flex; align-items: center; font-weight: 700; font-size: 16px; transition: opacity 0.2s; cursor: pointer; }",
  ".logo:hover { opacity: 0.8; }",
  ".nav-links { list-style: none; display: flex; gap: 40px; }",
  ".nav-links a { font-size: 14px; color: var(--muted); transition: color 0.2s; }",
  ".nav-links a:hover { color: var(--text); }",
  ".nav-cta { background: var(--lime); color: var(--black); font-size: 12px; font-weight: 600; padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.5px; transition: opacity 0.2s, transform 0.2s; }",
  ".nav-cta:hover { opacity: 0.88; transform: translateY(-2px); }",
  ".logo-img { display: block; height: 100px; width: auto; }",
  ".logo-text { display: none; font-weight: 700; font-size: 16px; white-space: nowrap; }",
  ".logo-text-lift { color: var(--lime); }",
  "section { padding: 100px 40px; max-width: 1200px; margin: 0 auto; }",
  ".hero { padding: 220px 40px 20px; max-width: 1200px; margin: 0 auto; text-align: center; position: relative; }",
  ".hero-bg { position: absolute; width: min(600px, 100%); aspect-ratio: 1; height: auto; background: radial-gradient(circle, rgba(232,255,71,0.1) 0%, transparent 70%); border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%, -50%); pointer-events: none; }",
  ".grid-overlay { position: fixed; width: 100%; height: 100%; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 50px 50px; pointer-events: none; z-index: 0; top: 0; left: 0; }",
  ".hero-inner { position: relative; z-index: 1; }",
  ".eyebrow { font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 20px; display: flex; align-items: center; justify-content: center; gap: 8px; opacity: 0; transform: translateY(20px); transition: all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }",
  ".eyebrow.visible { opacity: 1; transform: translateY(0); }",
  ".hero h1 { font-family: var(--font-display); font-size: clamp(48px, 10vw, 84px); font-weight: 700; margin: 24px 0; letter-spacing: -0.02em; line-height: 1.1; }",
  ".hero .subtitle { font-size: clamp(16px, 3vw, 20px); color: var(--muted); margin-bottom: 40px; max-width: 780px; margin-left: auto; margin-right: auto; line-height: 1.6; }",
  ".hero-phones { margin-top: 40px; margin-bottom: 80px; display: flex; justify-content: center; align-items: center; gap: 48px; width: 100%; flex-wrap: wrap; }",
  ".hero-device { display: flex; flex-direction: column; align-items: center; gap: 12px; }",
  ".hero-device-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; }",
  ".watch-stage { position: relative; width: 250px; display: flex; flex-direction: column; align-items: center; }",
  ".watch-stage--compact { width: 220px; }",
  ".watch-case { position: relative; width: 210px; height: 250px; background: linear-gradient(160deg, #2a2a2a, #111); border-radius: 48px; padding: 12px; box-shadow: 0 0 0 2px #3a3a3a, 0 0 0 6px #0d0d0d, 0 30px 80px rgba(0,0,0,0.65), 0 0 40px rgba(232,255,71,0.08); z-index: 1; }",
  ".watch-stage--compact .watch-case { width: 186px; height: 222px; border-radius: 42px; }",
  ".watch-crown { position: absolute; right: -8px; top: 72px; width: 8px; height: 36px; background: linear-gradient(90deg, #555, #2a2a2a); border-radius: 0 4px 4px 0; }",
  ".watch-btn { position: absolute; right: -6px; top: 122px; width: 6px; height: 28px; background: #2a2a2a; border-radius: 0 3px 3px 0; }",
  ".watch-screen { height: 100%; border-radius: 36px; background: radial-gradient(circle at 50% 20%, #1a2208 0%, #050505 55%); overflow: hidden; padding: 16px 14px 12px; display: flex; flex-direction: column; align-items: center; text-align: center; }",
  ".watch-stage--compact .watch-screen { border-radius: 32px; padding: 14px 12px 10px; }",
  ".watch-status { font-size: 9px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; color: var(--lime); display: flex; align-items: center; gap: 6px; }",
  ".watch-exercise { font-size: 13px; font-weight: 600; margin-top: 10px; color: var(--text); }",
  ".watch-weight { font-size: 12px; color: var(--muted); }",
  ".watch-count { font-family: var(--font-display); font-size: 64px; font-weight: 700; color: var(--lime); line-height: 1; margin: 4px 0 0; letter-spacing: -0.03em; }",
  ".watch-stage--compact .watch-count { font-size: 52px; }",
  ".watch-count-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; margin-top: -2px; }",
  ".watch-wave { display: flex; align-items: flex-end; gap: 3px; height: 18px; margin: 10px 0 6px; }",
  ".watch-wave span { width: 3px; background: var(--lime); border-radius: 2px; animation: watchWave 1.1s ease-in-out infinite; }",
  ".watch-wave span:nth-child(1) { height: 6px; animation-delay: 0s; }",
  ".watch-wave span:nth-child(2) { height: 12px; animation-delay: 0.1s; }",
  ".watch-wave span:nth-child(3) { height: 18px; animation-delay: 0.18s; }",
  ".watch-wave span:nth-child(4) { height: 10px; animation-delay: 0.08s; }",
  ".watch-wave span:nth-child(5) { height: 16px; animation-delay: 0.22s; }",
  ".watch-wave span:nth-child(6) { height: 8px; animation-delay: 0.14s; }",
  ".watch-wave span:nth-child(7) { height: 13px; animation-delay: 0.05s; }",
  "@keyframes watchWave { 0%, 100% { transform: scaleY(0.45); opacity: 0.55; } 50% { transform: scaleY(1); opacity: 1; } }",
  ".watch-voice { font-size: 10px; color: var(--lime); letter-spacing: 0.4px; }",
  ".watch-caption { font-size: 9px; color: #777; margin-top: auto; line-height: 1.3; }",
  ".watch-band { width: 118px; height: 36px; background: linear-gradient(180deg, #1a1a1a, #0d0d0d); border: 1px solid #2a2a2a; }",
  ".watch-band--top { border-radius: 8px 8px 0 0; margin-bottom: -6px; }",
  ".watch-band--bottom { border-radius: 0 0 8px 8px; margin-top: -6px; }",
  ".phone-frame { position: relative; width: min(360px, 72vw); margin: 0 auto; background: #1a1a1a; border-radius: 50px; padding: 10px; box-shadow: 0 0 0 2px #333, 0 0 0 5px #111, 0 50px 100px rgba(0,0,0,0.7), 0 0 60px rgba(232,255,71,0.06); }",
  ".phone-frame::before { content: ''; position: absolute; right: -5px; top: 110px; width: 4px; height: 55px; background: #2a2a2a; border-radius: 0 3px 3px 0; box-shadow: 0 70px 0 #2a2a2a; }",
  ".phone-frame::after { content: ''; position: absolute; left: -5px; top: 80px; width: 4px; height: 35px; background: #2a2a2a; border-radius: 3px 0 0 3px; box-shadow: 0 50px 0 #2a2a2a, 0 100px 0 #2a2a2a; }",
  ".phone-screen { border-radius: 42px; overflow: hidden; background: #000; aspect-ratio: 9/19.5; position: relative; }",
  ".phone-screen video { width: 100%; height: 100%; object-fit: cover; display: block; }",
  ".d1 { animation-delay: 0s; }",
  ".d2 { animation-delay: 0.1s; }",
  ".d3 { animation-delay: 0.2s; }",
  ".d4 { animation-delay: 0.3s; }",
  ".d5 { animation-delay: 0.4s; }",
  ".d6 { animation-delay: 0.5s; }",
  ".fade-up { opacity: 0; transform: translateY(20px); animation: fadeUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }",
  "@keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }",
  ".pulse-dot { color: var(--lime); animation: pulse 2s ease-in-out infinite; }",
  "@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }",
  ".hero-ctas { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; margin-bottom: 40px; }",
  ".cta-primary { background: var(--lime); color: var(--black); font-weight: 600; padding: 16px 32px; border-radius: 8px; border: none; cursor: pointer; font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px; transition: all 0.2s; }",
  ".cta-primary:hover { opacity: 0.88; transform: translateY(-2px); }",
  ".cta-secondary { background: transparent; border: 1px solid var(--border); color: var(--text); font-weight: 600; padding: 16px 32px; border-radius: 8px; cursor: pointer; font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px; transition: all 0.2s; }",
  ".cta-secondary:hover { border-color: rgba(232,255,71,0.3); }",
  ".feature-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }",
  ".feature-card { background: var(--card); padding: 40px; border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); }",
  ".feature-card:nth-child(2n) { border-right: none; }",
  ".feature-card:nth-last-child(-n+2) { border-bottom: none; }",
  ".feature-icon { font-size: 32px; margin-bottom: 16px; }",
  ".feature-title { font-size: 18px; font-weight: 600; margin-bottom: 10px; }",
  ".feature-desc { font-size: 15px; color: var(--muted); line-height: 1.6; }",
  ".showcase-grid { display: flex; justify-content: center; gap: 40px; flex-wrap: nowrap; align-items: flex-start; }",
  ".showcase-item { display: flex; flex-direction: column; align-items: center; gap: 16px; }",
  ".showcase-label { font-size: 14px; color: var(--muted); text-align: center; font-weight: 500; letter-spacing: 0.3px; }",
  ".showcase-item { flex: 1; min-width: 0; }",
  ".showcase-item .phone-frame { width: 100%; max-width: 320px; margin: 0 auto; }",
  "@media (max-width: 640px) { .showcase-grid { flex-wrap: wrap; gap: 48px; } .showcase-item { flex: unset; } .showcase-item .phone-frame { width: min(280px, 78vw); max-width: none; } }",
  ".steps-container { max-width: 900px; margin: 0 auto; }",
  ".step-row { display: grid; grid-template-columns: 80px 1fr; gap: 40px; align-items: start; margin-bottom: 40px; }",
  ".step-num { font-family: var(--font-display); font-size: 64px; font-weight: 700; color: var(--lime); line-height: 1; }",
  ".step-content { }",
  ".step-label { font-size: 20px; font-weight: 600; margin-bottom: 8px; }",
  ".step-detail { font-size: 15px; color: var(--muted); margin-bottom: 8px; }",
  ".testimonial-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; }",
  ".testimonial-card { background: var(--card); border: 1px solid var(--border); padding: 28px; border-radius: 12px; }",
  ".testimonial-text { font-size: 15px; color: var(--muted); line-height: 1.6; margin-bottom: 16px; font-style: italic; }",
  ".testimonial-author { display: flex; align-items: center; gap: 12px; }",
  ".testimonial-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--lime), #a8e6cf); display: flex; align-items: center; justify-content: center; color: var(--black); font-weight: 700; font-size: 16px; }",
  ".testimonial-handle { font-size: 13px; color: var(--muted); }",
  ".split-section { display: grid; grid-template-columns: 1fr 1fr; min-height: 560px; overflow: hidden; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }",
  ".split-img { position: relative; overflow: hidden; min-height: 400px; }",
  ".split-img img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; filter: brightness(0.75); }",
  ".split-content { display: flex; flex-direction: column; justify-content: center; padding: 80px 70px; background: var(--bg); }",
  ".split-tag { font-size: 11px; color: var(--lime); font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 20px; }",
  ".split-title { font-family: var(--font-display); font-size: clamp(26px, 3.5vw, 40px); font-weight: 600; line-height: 1.2; margin-bottom: 20px; }",
  ".split-body { font-size: 16px; color: var(--muted); line-height: 1.75; max-width: 460px; }",
  "@media (max-width: 900px) { .split-section { grid-template-columns: 1fr; } .split-img { min-height: 320px; order: 0; } .split-content { padding: 50px 28px; order: 1; } .split-content .split-body { max-width: 100%; } }",
  ".problem-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }",
  ".problem-card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 28px; }",
  ".problem-icon { font-size: 32px; margin-bottom: 12px; }",
  ".problem-title { font-size: 17px; font-weight: 600; margin-bottom: 10px; }",
  ".problem-desc { font-size: 14px; color: var(--muted); line-height: 1.6; }",
  ".waitlist-counter { text-align: center; padding: 60px 40px; background: var(--card); border: 1px solid var(--border); border-radius: 12px; margin-bottom: 60px; }",
  "#motra { scroll-margin-top: 96px; }",
  ".motra-panel { background: linear-gradient(135deg, rgba(232,255,71,0.05) 0%, transparent 100%); border: 1px solid rgba(232,255,71,0.25); border-radius: 12px; padding: 48px 40px; }",
  ".motra-panel .eyebrow { justify-content: flex-start; }",
  ".motra-headline { font-family: var(--font-display); font-size: clamp(28px, 6vw, 48px); font-weight: 600; line-height: 1.15; margin-bottom: 16px; letter-spacing: -0.02em; }",
  ".motra-proof { font-size: 18px; color: var(--muted); line-height: 1.6; margin-bottom: 40px; max-width: 700px; }",
  ".motra-points { display: grid; grid-template-columns: 1fr; gap: 16px; margin-bottom: 40px; }",
  ".motra-point { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 28px; }",
  ".motra-point-title { font-size: 17px; font-weight: 600; margin-bottom: 10px; }",
  ".motra-point-desc { font-size: 14px; color: var(--muted); line-height: 1.6; }",
  ".motra-form-heading { font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 16px; }",
  ".motra-layout { display: grid; grid-template-columns: minmax(200px, 240px) 1fr; gap: 48px; align-items: center; }",
  ".motra-visual { display: flex; justify-content: center; }",
  ".motra-copy { min-width: 0; }",
  ".motra-form { display: flex; gap: 12px; max-width: 600px; }",
  ".priority-field { margin: 0 0 16px; max-width: 600px; text-align: left; }",
  ".priority-label { font-size: 13px; color: var(--muted); margin-bottom: 10px; }",
  ".priority-pills { display: flex; flex-wrap: wrap; gap: 8px; }",
  ".priority-pill { background: transparent; border: 1px solid var(--border); color: var(--muted); border-radius: 100px; padding: 8px 14px; font-size: 13px; font-family: inherit; cursor: pointer; transition: border-color 0.2s, background 0.2s, color 0.2s; }",
  ".priority-pill:hover { border-color: rgba(232,255,71,0.4); color: var(--text); }",
  ".priority-pill.selected { background: var(--lime); border-color: var(--lime); color: var(--black); font-weight: 600; }",
  "@media (max-width: 900px) { .motra-layout { grid-template-columns: 1fr; gap: 32px; } .motra-visual { order: -1; } }",
  ".counter-number { font-family: var(--font-display); font-size: clamp(48px, 8vw, 96px); color: var(--lime); line-height: 1; }",
  ".counter-text { font-size: 16px; color: var(--muted); margin-top: 12px; }",
  ".pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-top: 40px; }",
  ".price-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 32px; display: flex; flex-direction: column; transition: all 0.3s; }",
  ".price-card.highlight { border-color: var(--lime); background: linear-gradient(135deg, rgba(232,255,71,0.05) 0%, transparent 100%); transform: scale(1.05); }",
  ".price-card:hover { border-color: rgba(232,255,71,0.3); }",
  ".price-name { font-size: 20px; font-weight: 600; margin-bottom: 8px; }",
  ".price-amount { font-family: var(--font-display); font-size: 36px; letter-spacing: 1px; color: var(--lime); margin-bottom: 8px; }",
  ".price-sub { font-size: 13px; color: var(--muted); margin-bottom: 20px; }",
  ".price-features { flex: 1; margin-bottom: 24px; }",
  ".price-features li { font-size: 14px; color: var(--muted); margin-bottom: 12px; line-height: 1.5; }",
  ".price-cta { background: var(--lime); color: var(--black); font-family: var(--font-body); font-weight: 600; font-size: 13px; padding: 14px 24px; border: none; border-radius: 6px; cursor: pointer; text-transform: uppercase; letter-spacing: 0.5px; transition: opacity 0.2s, transform 0.2s; }",
  ".price-cta:hover { opacity: 0.88; transform: translateY(-2px); }",
  ".faq-container { max-width: 900px; margin: 0 auto; display: grid; gap: 12px; }",
  ".faq-item { background: linear-gradient(135deg, rgba(232,255,71,0.03) 0%, transparent 100%); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; transition: all 0.3s; }",
  ".faq-item:hover { border-color: rgba(232,255,71,0.4); background: linear-gradient(135deg, rgba(232,255,71,0.08) 0%, transparent 100%); }",
  ".faq-q { font-size: 16px; font-weight: 600; cursor: pointer; display: flex; justify-content: space-between; align-items: center; user-select: none; color: var(--text); background: transparent; border: none; font-family: inherit; width: 100%; text-align: left; padding: 20px; }",
  ".faq-q:hover { color: var(--lime); }",
  ".faq-toggle { font-size: 18px; transition: transform 0.3s ease; color: var(--lime); flex-shrink: 0; margin-left: 16px; }",
  ".faq-toggle.open { transform: rotate(180deg); }",
  ".faq-a { font-size: 15px; color: var(--muted); line-height: 1.7; padding: 0 20px; max-height: 0; overflow: hidden; transition: max-height 0.3s ease; }",
  ".faq-a.open { max-height: 500px; padding: 0 20px 20px; }",
  ".coming-soon-badge { display: inline-block; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--black); background: var(--lime); padding: 3px 9px; border-radius: 100px; vertical-align: middle; }",
  ".step-row--upcoming { opacity: 0.7; border-left: 2px solid rgba(232,255,71,0.25); padding-left: 20px; margin-left: -22px; }",
  ".step-row--upcoming:hover { opacity: 1; }",
  ".roadmap-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }",
  ".roadmap-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 32px 28px; transition: border-color 0.3s, transform 0.3s; }",
  ".roadmap-card:hover { transform: translateY(-4px); }",
  ".roadmap-card--coming-soon { border-color: rgba(232,255,71,0.25); background: linear-gradient(135deg, rgba(232,255,71,0.04) 0%, var(--card) 60%); }",
  ".roadmap-card--coming-soon:hover { border-color: rgba(232,255,71,0.5); }",
  ".roadmap-card--planned { border-color: var(--border); }",
  ".roadmap-card--planned:hover { border-color: rgba(232,255,71,0.2); }",
  ".roadmap-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }",
  ".roadmap-icon { font-size: 28px; }",
  ".roadmap-badge { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 10px; border-radius: 100px; }",
  ".roadmap-badge--coming-soon { color: var(--black); background: var(--lime); }",
  ".roadmap-badge--planned { color: var(--muted); background: transparent; border: 1px solid var(--border); }",
  ".roadmap-title { font-size: 17px; font-weight: 600; margin-bottom: 10px; }",
  ".roadmap-desc { font-size: 14px; color: var(--muted); line-height: 1.6; }",
  ".hamburger { display: none; background: transparent; border: none; color: var(--text); font-size: 24px; cursor: pointer; padding: 0; width: 28px; height: 28px; }",
  ".mobile-menu { display: none; position: fixed; top: 60px; right: 0; background: rgba(10,10,10,0.95); backdrop-filter: blur(10px); border-left: 1px solid var(--border); width: min(280px, calc(100% - 20px)); z-index: 999; }",
  ".mobile-menu.open { display: block; }",
  ".mobile-menu a { display: block; width: 100%; padding: 16px 20px; color: var(--muted); text-align: left; text-decoration: none; font-size: 15px; cursor: pointer; transition: color 0.2s; }",
  ".mobile-menu a:hover { color: var(--text); }",
  ".mobile-menu-cta { background: var(--lime); color: var(--black); font-weight: 600; margin: 12px; padding: 12px 16px; border: none; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; cursor: pointer; width: calc(100% - 24px); }",
  ".mobile-menu-cta:hover { opacity: 0.88; }",
  "@media (max-width: 640px) { nav { padding: 8px 10px; } .logo-img { height: 80px; } .logo-text { display: none; } .hamburger { display: block; } .nav-links { display: none; } .nav-cta { display: none; } .hero { padding: 120px 20px 60px; } section { padding: 70px 20px; } .waitlist-form, .cta-form, .motra-form { flex-direction: column; } .motra-panel { padding: 32px 20px; } .hero-phones { gap: 36px; } .hero .phone-frame { width: min(240px, 64vw); } .step-num { font-size: 48px; width: 60px; } .step-row--upcoming { margin-left: 0; padding-left: 16px; } footer { flex-direction: column; gap: 12px; text-align: center; } .feature-card { border-right: none; border-bottom: 1px solid var(--border); } .feature-card:last-child { border-bottom: none; } .price-card.highlight { transform: scale(1); } .hero h1 { font-size: clamp(32px, 8vw, 48px); } .hero .subtitle { font-size: clamp(14px, 2.5vw, 16px); } .hero-phones { flex-direction: column; gap: 20px; } .phone-frame { max-width: 100%; } .problem-grid { grid-template-columns: 1fr; } .feature-grid { grid-template-columns: 1fr; } .roadmap-grid { grid-template-columns: 1fr; } .pricing-grid { grid-template-columns: 1fr; } }",
].join("\n");

export default function Home() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [motraEmail, setMotraEmail] = useState("");
  const [motraSubmitted, setMotraSubmitted] = useState(false);
  const [motraError, setMotraError] = useState("");
  const [motraLoading, setMotraLoading] = useState(false);
  const [watchPriority, setWatchPriority] = useState("");
  const [motraWatchPriority, setMotraWatchPriority] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const [heroRef, heroIn] = useInView(0.1);
  const [motraRef, motraIn] = useInView(0.1);
  const [probRef, probIn] = useInView(0.1);
  const [featRef, featIn] = useInView(0.1);
  const [showcaseRef, showcaseIn] = useInView(0.1);
  const [howRef, howIn] = useInView(0.1);
  const [pricRef, pricIn] = useInView(0.1);
  const [faqRef, faqIn] = useInView(0.1);
  const [ctaRef, ctaIn] = useInView(0.1);
  const [roadmapRef, roadmapIn] = useInView(0.1);

  const [expandedFaq, setExpandedFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const videoRef = useRef(null);


  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 30);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (window.location.hash !== "#motra") return;
    const el = document.getElementById("motra");
    if (!el) return;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  async function submitWaitlist({ emailValue, source, watchPriorityValue, setLoadingState, setErrorState, setSubmittedState, setEmailState, setPriorityState }) {
    if (!emailValue) return;

    setLoadingState(true);
    setErrorState("");

    try {
      const formspreeId = import.meta.env.VITE_FORMSPREE_ID;
      if (!formspreeId) {
        setErrorState("Form not configured yet");
        setLoadingState(false);
        return;
      }

      const payload = { email: emailValue };
      if (source) payload.source = source;
      if (watchPriorityValue) payload.watch_priority = watchPriorityValue;

      const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSubmittedState(true);
        setEmailState("");
        if (setPriorityState) setPriorityState("");
        if (source && typeof window.gtag === "function") {
          const event = { source };
          if (watchPriorityValue) event.watch_priority = watchPriorityValue;
          window.gtag("event", "waitlist_submit", event);
        }
      } else {
        setErrorState("Failed to join waitlist. Please try again.");
      }
    } catch (err) {
      setErrorState("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoadingState(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    return submitWaitlist({
      emailValue: email,
      watchPriorityValue: watchPriority,
      setLoadingState: setLoading,
      setErrorState: setError,
      setSubmittedState: setSubmitted,
      setEmailState: setEmail,
      setPriorityState: setWatchPriority,
    });
  }

  function handleMotraSubmit(e) {
    e.preventDefault();
    return submitWaitlist({
      emailValue: motraEmail,
      source: "motra",
      watchPriorityValue: motraWatchPriority,
      setLoadingState: setMotraLoading,
      setErrorState: setMotraError,
      setSubmittedState: setMotraSubmitted,
      setEmailState: setMotraEmail,
      setPriorityState: setMotraWatchPriority,
    });
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  const delays = [0, 0.1, 0.2, 0.3, 0.15, 0.05, 0.25, 0.35, 0.1, 0.2, 0.3, 0.05, 0.15, 0.25, 0.1];

  function cls(base, inV) {
    return base + (inV ? " visible" : "");
  }

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <nav className={scrolled ? "scrolled" : ""}>
        <Link to="/" className="logo">
          <img src={import.meta.env.BASE_URL + "voicelift-logo.png"} alt="VoiceLift" className="logo-img" />
          <span className="logo-text">VOICE<span className="logo-text-lift">LIFT</span></span>
        </Link>
        <ul className="nav-links">
          {NAV_LINKS.map((l) => (
            <li key={l}>
              <a href={"#" + l.toLowerCase().replace(/ /g, "-")}>{l}</a>
            </li>
          ))}
          <li>
            <Link to="/blog">Blog</Link>
          </li>
        </ul>
        <button
          className="nav-cta"
          onClick={() => scrollToId("motra")}
        >
          Join Beta Waitlist
        </button>
        <button
          className="hamburger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰
        </button>
      </nav>

      <div className={mobileMenuOpen ? "mobile-menu open" : "mobile-menu"}>
        {NAV_LINKS.map((l) => (
          <a
            key={l}
            href={"#" + l.toLowerCase().replace(/ /g, "-")}
            onClick={() => setMobileMenuOpen(false)}
          >
            {l}
          </a>
        ))}
        <Link to="/blog" onClick={() => setMobileMenuOpen(false)} style={{ display: "block", padding: "16px 20px", color: "var(--muted)", textDecoration: "none" }}>
          Blog
        </Link>
        <button
          className="mobile-menu-cta"
          onClick={() => {
            scrollToId("motra");
            setMobileMenuOpen(false);
          }}
        >
          Join Beta Waitlist
        </button>
      </div>

      <div className="hero" ref={heroRef}>
        <div className="hero-bg" />
        <div className="grid-overlay" />
        <div className="hero-inner">
          <div className={cls("eyebrow fade-up d1", heroIn)}>
            <span className="pulse-dot">●</span> Coming to Apple Watch — Join the Beta Waitlist
          </div>
          <h1 className={cls("fade-up d2", heroIn)}>Keep your Watch. Count every rep.</h1>
          <p className={cls("subtitle fade-up d3", heroIn)}>
            Motra stops renewing Jan 1, 2027 and leaves the App Store Mar 31, 2027. WHOOP's replacement drops Apple Watch and requires a $199+/yr WHOOP band. VoiceLift is building Apple Watch auto-rep detection, hands-free voice logging, and Motra CSV workout history import — not live on the App Store yet.
          </p>

          <div className={cls("hero-ctas fade-up d4", heroIn)}>
            <button className="cta-primary" onClick={() => scrollToId("motra")}>
              Join the Beta Waitlist
            </button>
            <button className="cta-secondary" onClick={() => scrollToId("features")}>
              Learn More
            </button>
          </div>

          <div className={cls("hero-phones fade-up d5", heroIn)}>
            <div className="hero-device">
              <WatchMockup />
              <span className="hero-device-label">Coming to Apple Watch</span>
            </div>
            <div className="hero-device">
              <div className="phone-frame">
                <div className="phone-screen">
                  <video ref={videoRef} autoPlay muted loop playsInline preload="auto">
                    <source src={import.meta.env.BASE_URL + "hero-demo.mp4"} type="video/mp4" />
                  </video>
                </div>
              </div>
              <span className="hero-device-label">Voice logging on iPhone</span>
            </div>
          </div>
        </div>
      </div>

      <section id="motra" ref={motraRef}>
        <div className="motra-panel">
          <div className="motra-layout">
            <div className={cls("motra-visual fade-up", motraIn)}>
              <WatchMockup compact />
            </div>
            <div className="motra-copy">
              <div className={cls("eyebrow fade-up", motraIn)}>
                <span className="pulse-dot">●</span> Switching from Motra?
              </div>
              <h2 className={cls("motra-headline fade-up", motraIn)}>
                Coming to Apple Watch — Join the Beta Waitlist
              </h2>
              <p className={cls("motra-proof fade-up", motraIn)}>
                Motra stops renewing Jan 1, 2027 and leaves the App Store Mar 31, 2027. WHOOP's replacement drops Apple Watch and requires a $199+/yr WHOOP band. VoiceLift is building Apple Watch auto-rep detection, hands-free voice logging, and Motra CSV workout history import — not live on the App Store today.
              </p>
              <div className="motra-points">
                {MOTRA_POINTS.map((point, i) => (
                  <div key={point.title} className={cls("motra-point fade-up", motraIn)} style={{ transitionDelay: `${delays[i]}s` }}>
                    <h3 className="motra-point-title">{point.title}</h3>
                    <p className="motra-point-desc">{point.desc}</p>
                  </div>
                ))}
              </div>
              <p className={cls("motra-form-heading fade-up", motraIn)}>Join the beta waitlist</p>
              {motraSubmitted ? (
                <div className={cls("fade-up", motraIn)} style={{ background: "rgba(232,255,71,0.1)", border: "1px solid rgba(232,255,71,0.3)", padding: "24px", borderRadius: "8px", color: "var(--lime)", maxWidth: "600px" }}>
                  ✓ Thanks for joining! We'll email you when the Apple Watch beta opens.
                </div>
              ) : (
                <form onSubmit={handleMotraSubmit} className="waitlist-form">
                  <WatchPriorityPills name="motra-watch-priority" value={motraWatchPriority} onChange={setMotraWatchPriority} />
                  <div className="motra-form">
                    <input
                      type="email"
                      name="email"
                      placeholder="your@email.com"
                      value={motraEmail}
                      onChange={(e) => setMotraEmail(e.target.value)}
                      required
                      aria-label="Email for Motra Apple Watch beta waitlist"
                      style={{
                        flex: 1,
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        padding: "14px 16px",
                        borderRadius: "6px",
                        color: "var(--text)",
                        fontSize: "14px",
                      }}
                    />
                    <button type="submit" className="cta-primary" disabled={motraLoading}>
                      {motraLoading ? "Joining..." : "Join Beta Waitlist"}
                    </button>
                  </div>
                </form>
              )}
              {motraError && <p style={{ color: "#ff6b6b", marginTop: "12px", fontSize: "14px" }}>{motraError}</p>}
            </div>
          </div>
        </div>
      </section>

      <div className="split-section">
        <div className="split-img">
          <img src={import.meta.env.BASE_URL + "bg-problems.jpg"} alt="Athlete mid-set at the gym — voice workout logging eliminates phone friction between sets" width="960" height="560" loading="lazy" />
        </div>
        <div className="split-content">
          <div className="split-tag">The Problem</div>
          <h2 className="split-title">Fumbling with your phone kills your momentum.</h2>
          <p className="split-body">Between sets, the last thing you want is a form. You lose focus, your rest runs long, and half your sets go unlogged. Most apps were built by people who don't train. It shows.</p>
        </div>
      </div>

      <section id="problems" ref={probRef}>
        <div style={{ maxWidth: "900px", margin: "0 auto", marginBottom: "60px" }}>
          <h2 className={cls("fade-up", probIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "16px" }}>
            The Problem
          </h2>
          <p className={cls("fade-up", probIn)} style={{ fontSize: "18px", color: "var(--muted)", lineHeight: "1.6" }}>
            Logging workouts sucks. Typing forms between sets kills your momentum. Apps don't understand how lifters talk. You skip tracking complicated sets, so your data dies with your effort.
          </p>
        </div>
        <div className="problem-grid">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="problem-card">
              <div className="problem-icon">{p.icon}</div>
              <h3 className="problem-title">{p.title}</h3>
              <p className="problem-desc">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" ref={featRef}>
        <h2 className={cls("fade-up", featIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "40px", textAlign: "center" }}>
          How It Works
        </h2>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={cls("feature-card fade-up", featIn)} style={{ transitionDelay: `${delays[i]}s` }}>
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section ref={showcaseRef} style={{ textAlign: "center" }}>
        <h2 className={cls("fade-up", showcaseIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "16px" }}>
          Inside the App
        </h2>
        <p className={cls("fade-up", showcaseIn)} style={{ fontSize: "18px", color: "var(--muted)", marginBottom: "60px" }}>
          Everything you need. Nothing you don't.
        </p>
        <div className="showcase-grid">
          <div className={cls("showcase-item fade-up d1", showcaseIn)}>
            <div className="phone-frame">
              <div className="phone-screen">
                <img src={import.meta.env.BASE_URL + "screen-feed.png"} alt="Workout Feed" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            </div>
            <span className="showcase-label">Weekly volume & workout history</span>
          </div>
          <div className={cls("showcase-item fade-up d2", showcaseIn)}>
            <div className="phone-frame">
              <div className="phone-screen">
                <img src={import.meta.env.BASE_URL + "screen-trends.png"} alt="PR Tracking" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            </div>
            <span className="showcase-label">Personal records & weight over time</span>
          </div>
          <div className={cls("showcase-item fade-up d3", showcaseIn)}>
            <div className="phone-frame">
              <div className="phone-screen">
                <img src={import.meta.env.BASE_URL + "screen-recovery.png"} alt="Muscle Recovery" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            </div>
            <span className="showcase-label">Muscle recovery tracking</span>
          </div>
        </div>
      </section>

      <div className="split-section">
        <div className="split-content">
          <div className="split-tag">Your Environment</div>
          <h2 className="split-title">Built for the gym floor. Not a quiet office.</h2>
          <p className="split-body">Loud music. Chalk dust. Heavy iron. VoiceLift was designed for real training conditions — not a form field. Speak naturally, log completely, get back to the bar.</p>
        </div>
        <div className="split-img">
          <img src={import.meta.env.BASE_URL + "bg-testimonials.jpg"} alt="Dark moody gym interior — VoiceLift built for real training environments, not quiet offices" width="960" height="560" loading="lazy" />
        </div>
      </div>

      <section id="how-it-works" ref={howRef}>
        <h2 className={cls("fade-up", howIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "60px", textAlign: "center" }}>
          The Process
        </h2>
        <div className="steps-container">
          {STEPS.map((step, i) => (
            <div key={i} className={cls(`step-row ${step.tag ? "step-row--upcoming" : ""} fade-up`, howIn)} style={{ transitionDelay: `${delays[i]}s` }}>
              <div className="step-num">{step.num}</div>
              <div className="step-content">
                <div className="step-label" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {step.label}
                  {step.tag && <span className="coming-soon-badge">{step.tag}</span>}
                </div>
                <p className="step-detail">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="split-section">
        <div className="split-img">
          <img src={import.meta.env.BASE_URL + "bg-cta.jpg"} alt="Athlete gripping barbell — track every rep, superset, and drop set with AI voice workout logging" width="960" height="560" loading="lazy" />
        </div>
        <div className="split-content">
          <div className="split-tag">Every Rep Counts</div>
          <h2 className="split-title">Supersets. Drop sets. Partials. All of it logged.</h2>
          <p className="split-body">Complex sets are where most apps fail you. They're too annoying to enter, so you skip them. VoiceLift captures the full picture — one sentence, zero friction.</p>
        </div>
      </div>

      {/* Pricing section hidden during waitlist phase
      <section id="pricing" ref={pricRef}>
        <h2 className={cls("fade-up", pricIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "16px", textAlign: "center" }}>
          Simple Pricing
        </h2>
        <p className={cls("fade-up", pricIn)} style={{ fontSize: "18px", color: "var(--muted)", lineHeight: "1.6", textAlign: "center", marginBottom: "40px", maxWidth: "600px", marginLeft: "auto", marginRight: "auto" }}>
          Free forever for basic logging. Pro for power users. Founding Member for true believers.
        </p>
        <div className="pricing-grid">
          {PRICING.map((p) => (
            <div key={p.name} className={cls(`price-card fade-up ${p.highlight ? "highlight" : ""}`, pricIn)}>
              <h3 className="price-name">{p.name}</h3>
              <div className="price-amount">{p.price}</div>
              {p.sub && <div className="price-sub">{p.sub}</div>}
              <ul className="price-features">
                {p.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <button className="price-cta">{p.cta}</button>
            </div>
          ))}
        </div>
      </section>
      */}

      <section id="faq" ref={faqRef}>
        <h2 className={cls("fade-up", faqIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "40px", textAlign: "center" }}>
          Questions?
        </h2>
        <div className="faq-container">
          {FAQS.map((faq, i) => (
            <div key={i} className={cls("faq-item fade-up", faqIn)} style={{ transitionDelay: `${delays[i]}s` }}>
              <button
                className="faq-q"
                onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
              >
                {faq.q}
                <span className={`faq-toggle ${expandedFaq === i ? "open" : ""}`}>∨</span>
              </button>
              <div className={`faq-a ${expandedFaq === i ? "open" : ""}`}>{faq.a}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="roadmap" ref={roadmapRef}>
        <h2 className={cls("fade-up", roadmapIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "40px", textAlign: "center" }}>
          Roadmap
        </h2>
        <div className="roadmap-grid">
          {ROADMAP.map((item) => (
            <div key={item.title} className={cls(`roadmap-card roadmap-card--${item.status} fade-up`, roadmapIn)}>
              <div className="roadmap-card-header">
                <span className="roadmap-icon">{item.icon}</span>
                <span className={`roadmap-badge roadmap-badge--${item.status}`}>
                  {item.status === "coming-soon" ? "Coming Soon" : "Planned"}
                </span>
              </div>
              <h3 className="roadmap-title">{item.title}</h3>
              <p className="roadmap-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="split-section">
        <div className="split-content">
          <div className="split-tag">Built Different</div>
          <h2 className="split-title">This is what training without friction looks like.</h2>
          <p className="split-body">No menus. No dropdowns. No interruptions. Just you, the bar, and your voice. VoiceLift gets out of the way so you can stay locked in.</p>
        </div>
        <div className="split-img">
          <img src={import.meta.env.BASE_URL + "bg-intensity.jpg"} alt="Focused athlete in the gym — hands-free strength training log with VoiceLift AI fitness app" width="960" height="560" loading="lazy" />
        </div>
      </div>

      <section id="cta" ref={ctaRef}>
        <div style={{ textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
          <h2 className={cls("fade-up", ctaIn)} style={{ fontSize: "clamp(28px, 6vw, 48px)", fontWeight: 600, marginBottom: "24px" }}>
            Join the Beta Waitlist
          </h2>
          <p className={cls("fade-up", ctaIn)} style={{ fontSize: "16px", color: "var(--muted)", marginBottom: "40px", lineHeight: "1.6" }}>
            Apple Watch auto-rep detection, hands-free voice logging, and Motra history import — coming to Apple Watch, not live on the App Store yet. Early access members get first in line.
          </p>

          {submitted ? (
            <div className={cls("fade-up", ctaIn)} style={{ background: "rgba(232,255,71,0.1)", border: "1px solid rgba(232,255,71,0.3)", padding: "24px", borderRadius: "8px", color: "var(--lime)" }}>
              ✓ Thanks for joining! We'll email you when the Apple Watch beta opens.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="waitlist-form">
              <WatchPriorityPills name="cta-watch-priority" value={watchPriority} onChange={setWatchPriority} />
              <div className="motra-form" style={{ margin: "0 auto" }}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    flex: 1,
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    padding: "14px 16px",
                    borderRadius: "6px",
                    color: "var(--text)",
                    fontSize: "14px",
                  }}
                />
                <button type="submit" className="cta-primary" disabled={loading}>
                  {loading ? "Joining..." : "Join Beta Waitlist"}
                </button>
              </div>
            </form>
          )}

          {error && <p style={{ color: "#ff6b6b", marginTop: "12px", fontSize: "14px" }}>{error}</p>}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
