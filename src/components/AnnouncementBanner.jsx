import { HashLink } from './HashLink'

export default function AnnouncementBanner() {
  return (
    <div className="tf-banner mcp-banner" role="region" aria-labelledby="mcp-banner-msg">
      <div className="wrap tf-banner-inner">
        <span className="pill pill-live">Live</span>
        <div className="mcp-banner-body">
          <p id="mcp-banner-msg">
            VoiceLift MCP write is now live. A connected AI assistant can draft, create, update and undo workout
            templates.
          </p>
          <HashLink className="mcp-banner-cta" hash="#assistant" data-cta="nav">
            Connect now
          </HashLink>
        </div>
      </div>
    </div>
  )
}
