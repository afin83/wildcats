import assert from 'node:assert/strict'
import test from 'node:test'
import { directoryLink, playerSearchTerm, rosterCount } from '../src/directory-privacy.ts'

test('locked cards prefer the total count and support older roster responses', () => {
  assert.equal(rosterCount({ player_count: 8, player_names: [] }), 8)
  assert.equal(rosterCount({ player_count: 0, player_names: ['Alex'] }), 0)
  assert.equal(rosterCount({ player_names: ['Alex', 'Sam'] }), 2)
  assert.equal(rosterCount({ player_names: [] }), 0)
  assert.equal(rosterCount({}), undefined)
})

test('player searches send only the first word and next initial', () => {
  for (const [input, expected] of [
    ['Alex', 'Alex'], ['Alex Lee', 'Alex L'], ['Drew H.', 'Drew H'],
    ['Anne-Marie O’Connell', 'Anne-Marie O'], ['Sam de Silva', 'Sam d'],
    ['Mary Jane Smith', 'Mary J'], ['Alex   Éclair', 'Alex É'],
  ]) assert.equal(playerSearchTerm(input), expected)
})

test('group and map links allow recognised destinations', () => {
  const group = 'https://www.facebook.com/groups/123/'
  const venue = 'https://www.google.com/maps/search/?api=1&query=Gym'
  assert.equal(directoryLink(group, 'facebook'), group)
  assert.equal(directoryLink(venue, 'venue'), venue)
  assert.equal(directoryLink(group, 'venue'), undefined)
  assert.equal(directoryLink(venue, 'facebook'), undefined)
})

test('Facebook group shares preserve the invitation and query string', () => {
  for (const url of [
    'https://www.facebook.com/share/g/AbC123/?mibextid=example',
    'https://m.facebook.com/share/g/AbC123',
  ]) assert.equal(directoryLink(url, 'facebook'), url)
})

test('untrusted, malformed and redirected links are omitted', () => {
  for (const url of [
    null, 'invalid', 'javascript:void(0)', 'http://facebook.com/groups/123',
    'https://facebook.com.invalid/groups/123', 'https://www.facebook.com/l.php',
    'https://www.facebook.com/share/g/', 'https://www.facebook.com/share/p/AbC123/',
    'https://www.facebook.com/share/g/AbC123/other', 'https://facebook.com.invalid/share/g/AbC123/',
    'https://user@maps.apple.com/', 'https://maps.google.com.invalid/',
    'https://www.google.com/url', 'https://maps.apple.com:8888/',
  ]) {
    assert.equal(directoryLink(url, 'facebook'), undefined)
    assert.equal(directoryLink(url, 'venue'), undefined)
  }
})
