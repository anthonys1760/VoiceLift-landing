/** Root-relative public asset URL that respects Vite `base` (GitHub Pages). */
export function publicUrl(path) {
  const base = import.meta.env.BASE_URL || '/'
  const clean = String(path).replace(/^\//, '')
  return `${base}${clean}`
}
