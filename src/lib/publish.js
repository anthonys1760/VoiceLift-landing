// Publishing is decided in America/Detroit on the day the site is built.
// A post dated today is included. A later date stays out until a build runs on that date.

export const PUBLISH_TIME_ZONE = 'America/Detroit'

export function detroitDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PUBLISH_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const year = parts.find((part) => part.type === 'year').value
  const month = parts.find((part) => part.type === 'month').value
  const day = parts.find((part) => part.type === 'day').value
  return `${year}-${month}-${day}`
}

function buildPublishToday() {
  if (typeof __VL_PUBLISH_TODAY__ === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(__VL_PUBLISH_TODAY__)) {
    return __VL_PUBLISH_TODAY__
  }
  if (typeof process !== 'undefined' && process.env && /^\d{4}-\d{2}-\d{2}$/.test(process.env.PUBLISH_TODAY || '')) {
    return process.env.PUBLISH_TODAY
  }
  return detroitDate(new Date())
}

export function isPublished(post, now) {
  if (!post || typeof post.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)) return false
  const today = now == null ? buildPublishToday() : detroitDate(now)
  return post.date <= today
}
