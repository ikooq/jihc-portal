import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Role } from '@/types'
import { demoUsers } from '@/mocks/data'
import { STORAGE_KEYS } from '@/services/config'
import { isInstagramLink, lifeService, resetMockLife } from '@/services/life.service'

const signIn = (role: Role) =>
  sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ user: demoUsers[role as 'student'], accessToken: 'demo', isDemo: true }))

async function run<T>(p: Promise<T>) {
  const settled = p.then(
    (v) => ({ ok: true as const, v }),
    (e: unknown) => ({ ok: false as const, e }),
  )
  await vi.runAllTimersAsync()
  const r = await settled
  if (!r.ok) throw r.e
  return r.v
}

const post = {
  title: 'Футбол 2F-1 против 2F-2',
  text: 'Тьюторы двух групп устроили вечерний матч на футбольном поле.',
  category: 'sport' as const,
}

describe('JIHC Life', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
    localStorage.clear()
    resetMockLife()
  })
  afterEach(() => vi.useRealTimers())

  it('only links to Instagram posts count', () => {
    expect(isInstagramLink('https://www.instagram.com/p/C1a2B3c4D5e/')).toBe(true)
    expect(isInstagramLink('https://instagram.com/reel/abc_123')).toBe(true)
    expect(isInstagramLink('https://www.instagram.com/jihc.life/')).toBe(true)
    expect(isInstagramLink('http://www.instagram.com/p/abc/')).toBe(false)
    expect(isInstagramLink('https://evil.example/instagram.com/p/abc')).toBe(false)
    // a post link needs the post itself
    expect(isInstagramLink('https://www.instagram.com/p/')).toBe(false)
    expect(isInstagramLink('https://www.instagram.com/p')).toBe(false)
    expect(isInstagramLink('https://www.instagram.com/reel/')).toBe(false)
    expect(isInstagramLink('https://www.instagram.com/p/abc/extra/')).toBe(false)
    expect(isInstagramLink('https://www.instagram.com/p/C1a2B3c4D5e/?igsh=xyz')).toBe(true)
    // the address of a post opened from the profile, and a reels share link
    expect(isInstagramLink('https://www.instagram.com/jihc.life/p/C1a2B3c4D5e/')).toBe(true)
    expect(isInstagramLink('https://www.instagram.com/jihc.life/reel/abc_123/')).toBe(true)
    expect(isInstagramLink('https://www.instagram.com/reels/abc_123/')).toBe(true)
    expect(isInstagramLink('https://www.instagram.com/jihc.life/p/')).toBe(false)
    expect(isInstagramLink('https://www.instagram.com/someone/p/abc/')).toBe(false)
  })

  it('the administration publishes, newest first, and can delete', async () => {
    signIn('admin')
    const p = await run(lifeService.createPost({ ...post, instagramUrl: 'https://www.instagram.com/p/abc/' }))
    const list = await run(lifeService.getPosts('all'))
    expect(list[0].id).toBe(p.id)
    expect(await run(lifeService.getPosts('dorm'))).not.toContainEqual(expect.objectContaining({ id: p.id }))
    await run(lifeService.deletePost(p.id))
    expect((await run(lifeService.getPosts())).some((x) => x.id === p.id)).toBe(false)
  })

  it('students and teachers read but do not publish', async () => {
    for (const role of ['student', 'teacher'] as const) {
      signIn(role)
      await expect(run(lifeService.createPost(post))).rejects.toMatchObject({ status: 403 })
      await expect(run(lifeService.deletePost('lp-1'))).rejects.toMatchObject({ status: 403 })
    }
  })

  it('a link that is not an Instagram post is refused', async () => {
    signIn('admin')
    await expect(run(lifeService.createPost({ ...post, instagramUrl: 'https://example.com/x' }))).rejects.toMatchObject({ status: 422 })
  })
})
