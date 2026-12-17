import test from 'node:test'
import assert from 'node:assert/strict'
import { localClub } from '../server/local-club.js'

function check({ url = '/api/training/unlock', method = 'POST', ip = '::1', headers = {} } = {}) {
  const req = {
    url, method, socket: { remoteAddress: ip },
    headers: { host: 'localhost:3000', origin: 'http://localhost:3000', 'content-type': 'application/json', ...headers },
  }
  const res = { end() {} }
  localClub(req, res, () => { res.statusCode = 'next' })
  return res.statusCode
}

test('live parent requests require loopback and a matching local origin', () => {
  assert.equal(check({ ip: '192.0.2.1' }), 403)
  assert.equal(check({ headers: { origin: undefined } }), 403)
  assert.equal(check({ headers: { origin: 'http://127.0.0.1:3000' } }), 403)
  assert.equal(check({ headers: { 'sec-fetch-site': 'cross-site' } }), 403)
  assert.equal(check({ headers: { 'content-type': 'text/plain' } }), 415)
  assert.equal(check({ method: 'GET' }), 405)
})

test('admin and unrecognised paths never reach the live club relay', () => {
  for (const url of ['/api/admin', '/api/admin/list', '/api/training/unlock?extra=1', '/api/directory/../admin']) {
    assert.equal(check({ url }), 'next')
  }
})
