import {afterAll, afterEach, beforeAll, describe, expect, it} from 'vitest'
import {setupServer} from 'msw/node'
import {createHandlers} from '../src/mock.js'
import {createApi} from '../src/api.js'
import {loadBookState} from '../src/request-state.js'

const server = setupServer(...createHandlers({latency:0}))
const client = scenario => createApi('https://lab.example', scenario)
beforeAll(()=>server.listen({onUnhandledRequest:'error'}))
afterEach(()=>server.resetHandlers(...createHandlers({latency:0})))
afterAll(()=>server.close())

describe('the UI request-state adapter against mock HTTP responses', () => {
  it('returns the books for success', async () => {
    const next = await loadBookState(client('success'))
    expect(next.status).toBe('ready')
    expect(next.books.map(book=>book.id)).toEqual(['1','2'])
  })
  it('distinguishes an empty success from a server error', async () => {
    await expect(loadBookState(client('empty'))).resolves.toEqual({status:'empty'})
  })
  it('shows an error and recovers on retry', async () => {
    const request = client('retry')
    await expect(loadBookState(request)).resolves.toEqual({status:'error'})
    await expect(loadBookState(request)).resolves.toMatchObject({status:'ready'})
  })
  it('resetting a demo resets its one-time failure', async () => {
    const request = client('retry')
    await request().catch(()=>{})
    await request()
    server.resetHandlers(...createHandlers({latency:0}))
    await expect(loadBookState(request)).resolves.toEqual({status:'error'})
  })
  it('does not turn a cancelled request into a user-facing error', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(loadBookState(client('success'), {signal:controller.signal})).rejects.toMatchObject({name:'AbortError'})
  })
})
