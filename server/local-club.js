import { request } from 'node:https'

const club = 'https://website-alpha-plum.vercel.app'

// Only the local development server mounts this handler. Never forward admin
// cookies, client-supplied routing headers, or arbitrary paths to the club.
export function localClub(req, res, next) {
  const path = req.url
  const directory = /^\/api\/directory(?:\?completed=1)?$/.test(path)
  const photo = /^\/api\/training\/photo\?team=[0-9a-f-]{36}$/i.test(path)
  const training = /^\/api\/training\/(details|unlock|forget)$/.test(path)
  if (!directory && !photo && !training) return next()
  const fail = status => { res.statusCode = status; res.end() }
  const { host, origin, cookie } = req.headers
  const ip = req.socket.remoteAddress
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip) ||
      !['localhost:3000', '127.0.0.1:3000'].includes(host) ||
      (origin && origin !== 'http://' + host) ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) return fail(403)

  const headers = {}
  if (req.method === 'POST' && !photo) {
    if (origin !== 'http://' + host) return fail(403)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(415)
    headers['content-type'] = 'application/json'
    headers.origin = club
  } else if (req.method !== 'GET' || training) return fail(405)

  const session = cookie?.split(/;\s*/).find(c => /^__Host-wildcats=[\w-]{43}$/.test(c))
  if (!directory && session) headers.cookie = session
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const upstream = request(club + path, { method: req.method, headers }, response => {
    res.statusCode = response.statusCode
    const type = response.headers['content-type']
    if (type) res.setHeader('Content-Type', type)
    const sessionCookie = response.headers['set-cookie']?.find(c => c.startsWith('__Host-wildcats='))
    if (training && sessionCookie) res.setHeader('Set-Cookie', sessionCookie)
    response.pipe(res)
  })
  upstream.setTimeout(20000, () => upstream.destroy(new Error('timeout')))
  upstream.on('error', () => res.headersSent ? res.destroy() : fail(502))
  res.on('close', () => upstream.destroy())
  req.pipe(upstream)
}
