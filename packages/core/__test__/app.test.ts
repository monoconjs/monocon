import { createApp } from '../src/app.ts'
import { provide } from '../src/provide.ts'
import type { RegisteredRoute } from '../src/registry.ts'

describe('provider factories', () => {
  it('passes the route option as the factory argument', async () => {
    let received: string[] | undefined
    const permission = provide((allowed: string[]) => ({
      beforeHandle: () => {
        received = allowed
        return { allowed }
      },
    }))

    const route: RegisteredRoute = {
      method: 'GET',
      path: '/admin',
      handler: () => ({ ok: true }),
      options: { permission: ['read'] },
      injects: { permission },
      meta: {},
    }

    const response = await createApp({ routes: [route] }).fetch(
      new Request('http://localhost/admin'),
    )

    expect(await response.json()).toEqual({ ok: true })
    expect(received).toEqual(['read'])
  })

  it('exposes non-object hook results under a named key', async () => {
    const text = provide({ beforeHandle: () => 'Hello' })
    const route: RegisteredRoute = {
      method: 'GET',
      path: '/text',
      handler: (ctx) => ({ value: (ctx as { text_result?: unknown }).text_result }),
      options: {},
      injects: { text },
      meta: {},
    }

    const response = await createApp({ routes: [route] }).fetch(
      new Request('http://localhost/text'),
    )

    expect(await response.json()).toEqual({ value: 'Hello' })
  })
})
