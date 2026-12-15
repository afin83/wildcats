import test from 'node:test'
import assert from 'node:assert/strict'
import { localTrainingHandler, trainingHandler } from '../server/training.js'

test('Vite accepts both loopback names only with matching origins on the configured port', async () => {
  const handler = localTrainingHandler('details', { TRAINING_ORIGIN: 'http://127.0.0.1:3000' })
  async function status(host, origin = 'http://' + host) {
    const res = { setHeader() {}, end() {} }
    await handler({ method: 'POST', headers: { host, origin }, body: {} }, res)
    return res.statusCode
  }
  // A matching origin reaches JSON content-type validation.
  assert.equal(await status('localhost:3000'), 415)
  assert.equal(await status('127.0.0.1:3000'), 415)
  assert.equal(await status('localhost:3000', 'https://other.test'), 403)
  assert.equal(await status('localhost:3001'), 403)
})

const origin = 'https://example.test'
const env = { TRAINING_ORIGIN: origin, TRAINING_FINGERPRINT_KEY: 'x'.repeat(32), VERCEL: '1' }
const headers = { origin, 'content-type': 'application/json', 'x-vercel-forwarded-for': '192.0.2.10' }
const code = { season: 'summer', code: 'abcd-2345', remember: true }
test('only direct local Vite requests can use the configured shortcut', async () => {
  const settings = { ...env, VERCEL: undefined, TRAINING_ORIGIN: 'http://localhost:3000',
    TRAINING_LOCAL_SHORTCUT: 'sample', TRAINING_LOCAL_PERSONAL_CODE: 'example-code' }
  let received
  const db = () => async (_, season, normal) => {
    received = normal
    return [{ result: { status: 401 } }]
  }
  async function check(handler, remoteAddress, extra = {}) {
    received = undefined
    await handler({ method: 'POST', socket: { remoteAddress }, body: { ...code, code: 'Sam-ple' },
      headers: { ...headers, host: 'localhost:3000', origin: settings.TRAINING_ORIGIN, ...extra } },
    { setHeader() {}, end() {} })
    return received
  }
  const local = localTrainingHandler('unlock', settings, db)
  assert.equal(await check(local, '127.0.0.1'), 'EXAMPLECODE')
  assert.equal(await check(local, '192.0.2.1'), 'SAMPLE')
  assert.equal(await check(local, '::1', { 'x-forwarded-for': '192.0.2.1' }), 'SAMPLE')
  assert.equal(await check(trainingHandler('unlock', settings, db), '127.0.0.1'), 'SAMPLE')
})

test('production shortcut requires a browser paired by successful personal access for the season', async () => {
  const settings = { ...env, VERCEL_ENV: 'production', TRAINING_PERSONAL_CODE: 'example-personal',
    TRAINING_PERSONAL_SHORTCUT: 'sample' }
  const sql = async (_, season, normal) => [{ result: {
    status: normal === 'EXAMPLEPERSONAL' ? 200 : 401, expiresAt: new Date(Date.now()+3600000).toISOString(),
  } }]
  const attempt = (value, cookie, season = 'summer', config = settings) =>
    call('unlock', { ...code, season, code: value }, sql, { headers: { ...headers, cookie } }, config)
  const failed = await attempt('sample')
  assert.equal(failed.statusCode, 401)
  assert.equal(failed.headers['Set-Cookie'], undefined)
  const paired = await attempt('example-personal')
  const device = paired.headers['Set-Cookie'][1]
  assert.match(device, /^__Host-wildcats-device=[\w-]{43}; Secure; HttpOnly; SameSite=Strict; Path=\/; Max-Age=\d+/)
  const proof = device.split(';')[0]
  assert.equal((await attempt('sam-ple', proof)).statusCode, 200)
  assert.equal((await attempt('sample', proof, 'winter')).statusCode, 401)
  assert.equal((await attempt('sample', proof, 'summer', { ...settings, VERCEL_ENV: 'preview' })).statusCode, 401)
  assert.equal((await attempt('sample', proof.slice(0, -1))).statusCode, 401)
})

async function call(action, body, sql, options = {}, settings = env) {
  const req = { method: 'POST', headers, body, ...options }
  const res = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value },
    end(data) { this.body = data },
  }
  await trainingHandler(action, settings, () => sql)(req, res)
  assert.equal(res.headers['Cache-Control'], 'private, no-store')
  return res
}

test('normalises codes, hashes sessions and remembers only on request', async () => {
  const queries = []
  const sql = async (_, ...args) => {
    queries.push(args)
    return [{ result: { status: 200, expiresAt: new Date(Date.now()+3600000).toISOString() } }]
  }
  const res = await call('unlock', code, sql)
  assert.equal(res.statusCode, 200)
  assert.equal(queries[0][1], 'ABCD2345')
  assert.equal(queries[0][4].length, 32)
  const cookie = res.headers['Set-Cookie']
  assert.match(cookie, /^__Host-wildcats=[\w-]{43}; Secure; HttpOnly; SameSite=Lax; Path=\/; Max-Age=\d+/)
  assert.ok(!res.body.includes(cookie.split(';')[0].split('=')[1]))
  const second = await call('unlock', { ...code, remember: false }, sql, { headers: { ...headers, cookie } })
  assert.deepEqual(queries[1][5], queries[0][4])
  assert.doesNotMatch(second.headers['Set-Cookie'], /Max-Age/)
  const forget = await call('forget', {}, sql, { headers: { ...headers, cookie } })
  assert.equal(forget.statusCode, 204)
  assert.match(forget.headers['Set-Cookie'], /Max-Age=0/)
})

test('rejects cross-origin and malformed requests before SQL', async () => {
  const sql = () => assert.fail()
  assert.equal((await call('unlock', code, sql, { headers: { ...headers, origin: 'https://other.test' } })).statusCode, 403)
  assert.equal((await call('unlock', { ...code, token: 'x' }, sql)).statusCode, 400)
  assert.equal((await call('details', { team: 'x' }, sql)).statusCode, 400)
  assert.equal((await call('search', { term: 'abc' }, sql)).statusCode, 400)
  assert.equal((await call('photo', {}, sql, { method: 'GET', url: '/photo?team=10000000-0000-4000-8000-000000000001' })).statusCode, 404)
})

test('throttled links and failed queries cannot set a cookie or leak credentials', async () => {
  const res = await call('unlock', { season: 'summer', token: 'a'.repeat(43), remember: true },
    async () => [{ result: { status: 429 } }])
  assert.equal(res.statusCode, 429)
  assert.equal(res.headers['Retry-After'], '60')
  assert.ok(!res.headers['Set-Cookie'])
  const failed = await call('unlock', code, async () => { throw new Error('secret') })
  assert.equal(failed.statusCode, 503)
  assert.equal(failed.body, undefined)
})
