import { Link, useLocation } from 'react-router-dom'

export function hashToSectionId(hash) {
  const id = String(hash || '').replace(/^#/, '')
  if (id === 'join' || id === 'invite') return 'waitlist'
  if (id === 'watch-first') return 'watch'
  return id
}

export const HOME_SECTION_LINKS = [
  { hash: 'watch', label: 'How it works' },
  { hash: 'assistant', label: 'AI assistant' },
  { hash: 'motra', label: 'Motra switch' },
  { hash: 'faq', label: 'FAQ' },
]

export function HashLink({ hash, children, onNavigate, ...props }) {
  const location = useLocation()
  const fragment = String(hash || '').replace(/^#/, '')
  const id = hashToSectionId(fragment)

  return (
    <Link
      to={{ pathname: '/', hash: fragment }}
      onClick={(event) => {
        if (location.pathname === '/') {
          const el = document.getElementById(id)
          if (el) {
            event.preventDefault()
            el.scrollIntoView()
            window.history.pushState(null, '', `#${fragment}`)
          }
        }
        onNavigate?.()
      }}
      {...props}
    >
      {children}
    </Link>
  )
}
