function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function inline(raw) {
  let html = escapeHtml(raw)
  html = html.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
    const dims = src.match(/(\d{2,5})x(\d{2,5})(?:\.\w+)?$/)
    const dim = dims ? ` width="${dims[1]}" height="${dims[2]}"` : ''
    return `<img src="${src}" alt="${alt}" loading="lazy"${dim}>`
  })
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const external = /^https?:\/\//i.test(href)
    const extra = external ? ' target="_blank" rel="noopener noreferrer"' : ''
    return `<a href="${href}"${extra}>${label}</a>`
  })
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  return html
}

export function renderMarkdown(md) {
  const source = String(md ?? '').replace(/^\s*# [^\n]+\n/, '')
  const lines = source.split('\n')
  const out = []
  let para = []
  let list = null
  let items = []

  function flushPara() {
    const text = para.join(' ').trim()
    para = []
    if (text) out.push(`<p>${inline(text)}</p>`)
  }

  function flushList() {
    if (!list) return
    out.push(`<${list}>${items.map((item) => `<li>${inline(item)}</li>`).join('')}</${list}>`)
    list = null
    items = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushPara()
      flushList()
      continue
    }
    const heading = line.match(/^(#{2,3})\s+(.*)$/)
    if (heading) {
      flushPara()
      flushList()
      const tag = heading[1].length === 2 ? 'h2' : 'h3'
      out.push(`<${tag}>${inline(heading[2])}</${tag}>`)
      continue
    }
    const bullet = line.match(/^[-*]\s+(.*)$/)
    if (bullet) {
      flushPara()
      if (list && list !== 'ul') flushList()
      list = 'ul'
      items.push(bullet[1])
      continue
    }
    const numbered = line.match(/^\d+\.\s+(.*)$/)
    if (numbered) {
      flushPara()
      if (list && list !== 'ol') flushList()
      list = 'ol'
      items.push(numbered[1])
      continue
    }
    flushList()
    para.push(line)
  }
  flushPara()
  flushList()
  return out.join('\n')
}
