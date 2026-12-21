import assert from 'node:assert/strict'
import test from 'node:test'
import { saveAndroidExport } from '../../src/export/androidExport.js'

function fakePlugin(saved = true) {
  const events = []
  return {
    events,
    async prepare(args) { events.push(['prepare', args]) },
    async append({ data }) { events.push(['append', Buffer.from(data, 'base64')]) },
    async save() { events.push(['save']); return { saved } },
    async discard() { events.push(['discard']) },
  }
}

await test('stages the exact binary bytes in order, then opens the system picker', async () => {
  const plugin = fakePlugin()
  const bytes = Buffer.alloc(550000)
  for (let i = 0; i < bytes.length; i++) bytes[i] = i % 251
  assert.equal(await saveAndroidExport(plugin, new Blob([bytes]), '选型.gif'), true)
  assert.deepEqual(plugin.events.map(([event]) => event), ['prepare', 'append', 'append', 'append', 'save', 'discard'])
  assert.deepEqual(plugin.events[0][1], { filename: '选型.gif', size: bytes.length })
  const chunks = plugin.events.filter(([event]) => event === 'append').map(([, chunk]) => chunk)
  assert.ok(chunks.every(chunk => chunk.length <= 256 * 1024))
  assert.deepEqual(Buffer.concat(chunks), bytes)
})

await test('cancellation is not reported as a save and clears the staged file', async () => {
  const plugin = fakePlugin(false)
  assert.equal(await saveAndroidExport(plugin, new Blob(['{}']), '配置.json'), false)
  assert.deepEqual(plugin.events.at(-1), ['discard'])
})

await test('cleans up failed exports without masking the save error or blocking retries', async () => {
  const plugin = fakePlugin()
  const error = new Error('document provider failed')
  plugin.save = async () => { throw error }
  plugin.discard = async () => { throw new Error('cleanup failed') }
  await assert.rejects(saveAndroidExport(plugin, new Blob(['{}']), '配置.json'), error)
  assert.equal(await saveAndroidExport(fakePlugin(), new Blob(['{}']), '配置.json'), true)
})

await test('does not stage an empty or oversized export', async () => {
  const plugin = fakePlugin()
  await assert.rejects(saveAndroidExport(plugin, new Blob([]), '配置.json'), /32 MiB/)
  await assert.rejects(saveAndroidExport(plugin, { size: 32 * 1024 * 1024 + 1 }, '配置.json'), /32 MiB/)
  assert.deepEqual(plugin.events, [])
})
