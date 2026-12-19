import type { LoginRequest, Role, Session } from '@/types'
import { api, ApiError } from './api/client'
import { USE_MOCKS, currentLocale } from './config'
import { demoUsers, groups } from '@/mocks/data'
import { sleep } from '@/utils'

export interface AuthService {
  login(req: LoginRequest): Promise<Session>
  /** Demo Access — only ever returns fictional test accounts */
  demoLogin(role: Role): Promise<Session>
  logout(): Promise<void>
  requestPasswordReset(email: string): Promise<void>
}

const httpAuth: AuthService = {
  login: (req) => api.post<Session>('/auth/login', req),
  demoLogin: (role) => api.post<Session>('/auth/demo', { role }),
  logout: () => api.post<void>('/auth/logout'),
  requestPasswordReset: (email) => api.post<void>('/auth/password/forgot', { email }),
}

function demoSession(role: Role): Session {
  const user = demoUsers[role]
  // the group name is read at sign-in, so it follows a move to the next course (an archived group keeps its last name)
  const group = user.groupId ? groups.find((g) => g.id === user.groupId) : undefined
  return {
    accessToken: `demo-${role}-${Date.now()}`,
    expiresAt: new Date(Date.now() + 8 * 3600000).toISOString(),
    user: group ? { ...user, groupName: group.name } : user,
    isDemo: true,
  }
}

const mockAuth: AuthService = {
  async login({ email, password }) {
    await sleep(700)
    const match = Object.values(demoUsers).find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!match || password !== 'demo1234') {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        { ru: 'Неверный email или пароль', kz: 'Email немесе құпиясөз қате', en: 'Wrong email or password' }[currentLocale()],
      )
    }
    return demoSession(match.role)
  },
  async demoLogin(role) {
    await sleep(450)
    return demoSession(role)
  },
  async logout() {
    await sleep(100)
  },
  async requestPasswordReset() {
    await sleep(600)
  },
}

export const authService: AuthService = USE_MOCKS ? mockAuth : httpAuth
