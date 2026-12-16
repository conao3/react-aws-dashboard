import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getGreeting, hasBackend, logHello } from '../src/eel.ts'

function mockBridge(t, methods = {}) {
  globalThis.window = { eel: {
    get_greeting(name) {
      return async () => 'hello ' + name
    },
    hello_world() {
      return async () => null
    },
    ...methods,
  } }
  t.after(() => { delete globalThis.window })
}

test('preview without Eel does not throw until an RPC is requested', async (t) => {
  assert.equal(hasBackend(), false)
  globalThis.window = {}
  t.after(() => { delete globalThis.window })
  assert.equal(hasBackend(), false)
  await assert.rejects(getGreeting('world'), /Python backend is not available/)
})

test('an incomplete bridge is treated as unavailable', async (t) => {
  mockBridge(t, { get_greeting: undefined })
  assert.equal(hasBackend(), false)
  await assert.rejects(logHello(), /Python backend is not available/)
})

test('the greeting passes the name to Eel and calls its returned function', async (t) => {
  mockBridge(t)
  assert.equal(hasBackend(), true)
  assert.equal(await getGreeting('世界'), 'hello 世界')
})

test('the log demo waits for Eel to acknowledge the call', async (t) => {
  let acknowledge
  mockBridge(t, {
    hello_world: () => () => new Promise((resolve) => { acknowledge = resolve }),
  })
  let completed = false
  const result = logHello().then(() => { completed = true })
  await Promise.resolve()
  assert.equal(completed, false)
  acknowledge(null)
  await result
  assert.equal(completed, true)
})

test('an invalid response is not presented as a greeting', async (t) => {
  mockBridge(t, { get_greeting: () => async () => null })
  await assert.rejects(getGreeting('world'), /invalid greeting/)
})

test('a disconnected bridge can fail synchronously or reject an RPC', async (t) => {
  mockBridge(t, {
    hello_world() { throw new Error('websocket is closed') },
    get_greeting: () => async () => { throw new Error('server rejected the call') },
  })
  await assert.rejects(logHello(), /websocket is closed/)
  await assert.rejects(getGreeting('world'), /server rejected the call/)
})

test('an unanswered call times out', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  mockBridge(t, { get_greeting: () => () => new Promise(() => {}) })
  const result = assert.rejects(getGreeting('world'), /did not respond/)
  t.mock.timers.tick(4000)
  await result
})
