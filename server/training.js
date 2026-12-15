import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import postgres from 'postgres'

const cookie = '__Host-wildcats'
const digest = value => createHash('sha256').update(value).digest()
const sessionToken = request => {
  const token = request.headers.cookie?.split(/;\s*/).find(part => part.startsWith(cookie + '='))?.slice(cookie.length + 1)
  return token && /^[\w-]{43}$/.test(token) ? token : null
}
const setCookie = (res, value, seconds, device) => {
  const lifetime = seconds === undefined ? '' : '; Max-Age=' + Math.max(0, Math.floor(seconds))
  const session = cookie + '=' + value + '; Secure; HttpOnly; SameSite=Lax; Path=/' + lifetime
  res.setHeader('Set-Cookie', device ? [session,
    cookie + '-device=' + device + '; Secure; HttpOnly; SameSite=Strict; Path=/' + lifetime] : session)
}

let pool
function connection(env) {
  if (!env.TRAINING_DATABASE_URL) throw new Error('Missing training connection')
  return pool ??= postgres(env.TRAINING_DATABASE_URL, {
    ssl: { rejectUnauthorized: true, ca: env.TRAINING_DATABASE_CA?.replaceAll('\\n', '\n') },
    // Don't pipeline simultaneous reads through the transaction pooler.
    prepare: false, max: 2, max_pipeline: 1, idle_timeout: 20, connect_timeout: 6,
    query_timeout: 10, queue_timeout: 10,
  })
}

async function readBody(req) {
  if (Number(req.headers['content-length']) > 1024) return
  if (req.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > 1024) return
    return req.body
  }
  let body = ''
  for await (const part of req) {
    body += part
    if (Buffer.byteLength(body) > 1024) return
  }
  return JSON.parse(body)
}

function send(res, status, data) {
  res.statusCode = status
  if (status === 429) res.setHeader('Retry-After', '60')
  if (data === undefined) return res.end()
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(data))
}

async function photo(req, res, sql, env, session) {
  if (req.method !== 'GET') return send(res, 405)
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  const team = new URL(req.url, 'https://localhost').searchParams.get('team')
  if (!session || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(team)) return send(res, 404)
  const key = env.TRAINING_STORAGE_KEY
  if (!env.VITE_SUPABASE_URL?.startsWith('https://')) return send(res, 503)
  const options = { redirect: 'error', signal: AbortSignal.timeout(15000) }
  let image
  if (key) {
    const [{ path }] = await sql`select wildcats_training.photo(${team},${session}) as path`
    if (!path) return send(res, 404)
    const url = new URL('/storage/v1/object/authenticated/hall-of-fame-photos/' + path, env.VITE_SUPABASE_URL)
    const headers = { apikey: key }
    if (!key.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + key
    image = await fetch(url, { ...options, headers })
  } else {
    const url = new URL('/functions/v1/team-photo', env.VITE_SUPABASE_URL)
    image = await fetch(url, { ...options, method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ team, session: sessionToken(req) }) })
  }
  const type = image.headers.get('content-type')
  if (!image.ok || !['image/jpeg','image/webp','image/png'].includes(type)) return send(res, 404)
  res.setHeader('Content-Type', type)
  res.statusCode = 200
  for await (const chunk of image.body) res.write(chunk)
  res.end()
}

// Vite only. Accept either loopback name on the configured port, with matching Host and Origin.
export function localTrainingHandler(action, env, database = connection) {
  const local = /^http:\/\/(localhost|127\.0\.0\.1):(\d+)$/.exec(env.TRAINING_ORIGIN)
  if (!local || env.VERCEL) return trainingHandler(action, env, database)
  const shortcut = normaliseCode(env.TRAINING_LOCAL_SHORTCUT)
  const personal = normaliseCode(env.TRAINING_LOCAL_PERSONAL_CODE)
  function resolveCode(code, req) {
    const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
    if (!loopback || req.headers.forwarded || req.headers['x-forwarded-for']) return code
    return shortcut && personal && code === shortcut ? personal : code
  }
  const hosts = new Map(['localhost', '127.0.0.1'].map(name => {
    const host = name + ':' + local[2]
    return [host, trainingHandler(action, { ...env, TRAINING_ORIGIN: 'http://' + host }, database, resolveCode)]
  }))
  return (req, res) => {
    const handler = hosts.get(req.headers.host)
    return handler ? handler(req, res) : send(res, 403)
  }
}

const normaliseCode = code => code?.toUpperCase().replace(/[\s-]/g,'') ?? null

function personalAccess(env, req, season, code, remember) {
  const personal = normaliseCode(env.TRAINING_PERSONAL_CODE)
  const shortcut = normaliseCode(env.TRAINING_PERSONAL_SHORTCUT)
  if (env.VERCEL_ENV !== 'production' || !personal || !shortcut || !code) return { code }
  const device = createHmac('sha256', env.TRAINING_FINGERPRINT_KEY)
    .update(JSON.stringify(['personal-device', season, personal])).digest('base64url')
  if (code === personal && remember) return { code, device }
  const proof = req.headers.cookie?.split(/;\s*/).find(part => part.startsWith(cookie + '-device='))?.split('=')[1]
  if (code === shortcut && proof && /^[\w-]{43}$/.test(proof) &&
      timingSafeEqual(Buffer.from(proof), Buffer.from(device))) return { code: personal }
  return { code }
}

export function trainingHandler(action, env = process.env, database = connection, resolveCode = code => code) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      const tokenCookie = sessionToken(req)
      const session = tokenCookie ? digest(tokenCookie) : null
      if (action === 'photo') return await photo(req, res, database(env), env, session)
      if (req.method !== 'POST') return send(res, 405)
      if (!env.TRAINING_ORIGIN || req.headers.origin !== env.TRAINING_ORIGIN) return send(res, 403)
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(res, 415)
      let body
      try { body = await readBody(req) } catch { return send(res, 400) }
      const fields = {
        unlock: ['season','code','token','remember'], details: ['season','age'], forget: [],
      }[action]
      if (!fields || !body || typeof body !== 'object' || Array.isArray(body) ||
          Object.keys(body).some(key => !fields.includes(key))) return send(res, 400)
      const { season = null, age = null, remember, token = null, code = null } = body
      if (season !== null && (typeof season !== 'string' || !/^[a-z0-9-]{1,80}$/.test(season))) return send(res, 400)
      const sql = database(env)
      if (action === 'forget') {
        if (session) await sql`select wildcats_training.forget(${session})`
        setCookie(res, '', 0)
        return send(res, 204)
      }
      if (action === 'details') {
        if (age !== null && ![10,12,14,16,18,21].includes(age)) return send(res, 400)
        const [{ result }] = await sql`select wildcats_training.details(${season},${age},${session}) as result`
        return send(res, 200, result)
      }
      const ip = env.VERCEL ? req.headers['x-vercel-forwarded-for'] : req.socket.remoteAddress
      if (!isIP(ip)) return send(res, 503)
      if (!season || typeof remember !== 'boolean' || (code === null) === (token === null) ||
          (code !== null && (typeof code !== 'string' || code.length > 32)) ||
          (token !== null && (typeof token !== 'string' || !/^[\w-]{43}$/.test(token)))) return send(res, 400)
      if (!env.TRAINING_FINGERPRINT_KEY || env.TRAINING_FINGERPRINT_KEY.length < 32) return send(res, 503)
      const fingerprint = createHmac('sha256', env.TRAINING_FINGERPRINT_KEY).update(ip).digest()
      const next = randomBytes(32).toString('base64url')
      const { code: normal, device } = personalAccess(env, req, season, resolveCode(normaliseCode(code), req), remember)
      const [{ result }] = await sql`select wildcats_training.unlock(${season},${normal},${token},
        ${fingerprint},${digest(next)},${session}) as result`
      if (result.status !== 200) return send(res, result.status)
      setCookie(res, next, remember ? (Date.parse(result.expiresAt) - Date.now()) / 1000 : undefined,
        result.team ? undefined : device)
      return send(res, 200, result)
    } catch (error) {
      if (res.headersSent) return res.destroy()
      // Driver errors can include query parameters. Never log the exception.
      return send(res, error.code === 'PT429' ? 429 : 503)
    }
  }
}
