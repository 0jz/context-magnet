import test from 'node:test'
import assert from 'node:assert/strict'
import { identify, search, snapshot } from './context.js'

const name = '0jz.context.json'
const data = await snapshot('example')
const { magnet } = await identify(data, name)

test('example matches the published magnet', () => {
  assert.equal(magnet, 'magnet:?xt=urn:btih:3345e8df784eedf031359a1fd2465bc32718f5b3&dn=0jz.context.json')
})

test('returns only matching notes', async () => {
  const results = await search(data, name, magnet, 'CYCLE')
  assert.deepEqual(results.map(n => n.file), ['construction.md'])
})

test('rejects modified content before search', async () => {
  const edited = Buffer.from(data.toString().replace('16 edges', '17 edges'))
  await assert.rejects(search(edited, name, magnet, 'edges'), /does not match/)
})
