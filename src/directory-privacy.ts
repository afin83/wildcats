export function directoryLink(value: string | null, kind: 'facebook' | 'venue') {
  if (!value) return
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return
    const host = url.hostname
    if (kind === 'facebook') {
      if (!['facebook.com', 'www.facebook.com', 'm.facebook.com'].includes(host)) return
      const group = /^\/groups\/[^/]+/.test(url.pathname)
      const groupShare = /^\/share\/g\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)
      if (!group && !groupShare) return
    } else {
      const google = ['google.com', 'www.google.com', 'google.com.au', 'www.google.com.au']
      const maps = ['maps.google.com', 'maps.google.com.au', 'maps.apple.com', 'maps.app.goo.gl']
      if (!maps.includes(host) && !(google.includes(host) && /^\/maps(?:\/|$)/.test(url.pathname))) return
    }
    return url.href
  } catch {
    return
  }
}
