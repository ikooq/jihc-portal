import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authService } from '@/services/auth.service'
import { USE_MOCKS } from '@/services/config'

describe('demo auth (mock service)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  it('runs on mocks by default', () => {
    expect(USE_MOCKS).toBe(true)
  })

  it.each(['student', 'teacher', 'admin'] as const)('demo login as %s gives a demo session for that role', async (role) => {
    const p = authService.demoLogin(role)
    await vi.runAllTimersAsync()
    const s = await p
    expect(s.isDemo).toBe(true)
    expect(s.user.role).toBe(role)
    expect(new Date(s.expiresAt).getTime()).toBeGreaterThan(Date.now())
  })

  it('rejects a wrong password', async () => {
    const p = authService.login({ email: 'teacher1@demo.jihc.kz', password: 'nope' } as never)
    const check = expect(p).rejects.toMatchObject({ status: 401 })
    await vi.runAllTimersAsync()
    await check
  })
})
