import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function detroitPublishToday() {
  if (process.env.PUBLISH_TODAY && /^\d{4}-\d{2}-\d{2}$/.test(process.env.PUBLISH_TODAY)) {
    return process.env.PUBLISH_TODAY
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Detroit',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const year = parts.find((part) => part.type === 'year').value
  const month = parts.find((part) => part.type === 'month').value
  const day = parts.find((part) => part.type === 'day').value
  return `${year}-${month}-${day}`
}

function splitPostObjects(source) {
  const marker = 'export const blogPosts = ['
  const start = source.indexOf(marker)
  if (start < 0) return null
  let i = start + marker.length
  const objects = []
  while (i < source.length) {
    while (i < source.length && source[i] !== '{' && source[i] !== ']') i += 1
    if (source[i] === ']') return { start, arrayStart: start + marker.length, arrayEnd: i, objects }
    const objectStart = i
    let depth = 0
    let quote = ''
    while (i < source.length) {
      const char = source[i]
      if (quote) {
        if (char === '\\') {
          i += 2
          continue
        }
        if (char === quote) quote = ''
        i += 1
        continue
      }
      if (char === '"' || char === "'" || char === '`') {
        quote = char
        i += 1
        continue
      }
      if (char === '{') depth += 1
      if (char === '}') {
        depth -= 1
        if (depth === 0) {
          objects.push(source.slice(objectStart, i + 1))
          i += 1
          break
        }
      }
      i += 1
    }
  }
  return null
}

function stripUnpublishedPosts() {
  const today = detroitPublishToday()
  return {
    name: 'strip-unpublished-posts',
    transform(code, id) {
      if (!id.endsWith('/src/data/blogPosts.js')) return null
      const parts = splitPostObjects(code)
      if (!parts) return null
      const kept = parts.objects.filter((object) => {
        const match = object.match(/date:\s*"(\d{4}-\d{2}-\d{2})"/)
        return !match || match[1] <= today
      })
      if (kept.length === parts.objects.length) return null
      const next = `${code.slice(0, parts.arrayStart)}\n${kept.join(',\n')}\n${code.slice(parts.arrayEnd)}`
      return { code: next, map: null }
    },
  }
}

export default defineConfig({
  define: {
    __VL_PUBLISH_TODAY__: JSON.stringify(detroitPublishToday()),
  },
  plugins: [react(), stripUnpublishedPosts()],
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
