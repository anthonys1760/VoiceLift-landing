import DOMPurify from 'dompurify'
import { Marked } from 'marked'

const SANITIZE = {
  ADD_ATTR: ['loading', 'width', 'height', 'target', 'rel'],
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function dimensionsFromSrc(src) {
  const queryW = /[?&](?:w|width)=(\d+)/i.exec(src)
  const queryH = /[?&](?:h|height)=(\d+)/i.exec(src)
  if (queryW && queryH) return { width: queryW[1], height: queryH[1] }
  const file = /(?:^|[^\d])(\d{2,5})x(\d{2,5})(?:\.\w+)?(?:$|[?#])/.exec(src)
  if (file) return { width: file[1], height: file[2] }
  return null
}

const marked = new Marked({ gfm: true })

marked.use({
  renderer: {
    heading({ tokens, depth }) {
      if (depth === 1) return ''
      const text = this.parser.parseInline(tokens)
      return `<h${depth}>${text}</h${depth}>\n`
    },
    image({ href, text }) {
      const src = href || ''
      const dims = dimensionsFromSrc(src)
      const dimAttrs = dims ? ` width="${dims.width}" height="${dims.height}"` : ''
      return `<img src="${escapeAttr(src)}" alt="${escapeAttr(text || '')}" loading="lazy"${dimAttrs}>`
    },
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens)
      const url = href || ''
      const external = /^https?:\/\//i.test(url)
      const extra = external ? ' target="_blank" rel="noopener noreferrer"' : ''
      return `<a href="${escapeAttr(url)}"${extra}>${label}</a>`
    },
  },
})

let purifyInstance = null
let purifyWindow = null

function nodePurifyWindow() {
  const moduleApi = Function('return process.getBuiltinModule("module")')()
  const require = moduleApi.createRequire(import.meta.url)
  const { JSDOM } = require('jsdom')
  return new JSDOM('<!DOCTYPE html><html><body></body></html>').window
}

function getPurify() {
  const currentWindow = typeof window !== 'undefined' ? window : purifyWindow || nodePurifyWindow()
  if (!purifyInstance || purifyWindow !== currentWindow) {
    purifyWindow = currentWindow
    purifyInstance = DOMPurify(currentWindow)
  }
  return purifyInstance
}

function prepareMarkdown(md, title) {
  return String(md ?? '').replace(/^\s*#\s+([^\n]*)\n/, (line, heading) => {
    const text = heading.trim()
    if (!text) return ''
    if (title && text === title.trim()) return ''
    return `## ${text}\n`
  })
}

export function renderMarkdown(md, options = {}) {
  const raw = marked.parse(prepareMarkdown(md, options.title), { async: false })
  return getPurify().sanitize(String(raw), SANITIZE)
}
