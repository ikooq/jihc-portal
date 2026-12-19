import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import type { Locale, Role } from '@/types'
import { demoUsers } from '@/mocks/data'
import { STORAGE_KEYS } from '@/services/config'
import { I18nProvider } from '@/locales'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { ToastProvider } from '@/components/ui/Toast'

/** A demo session, as the login page leaves it */
export function signInDemo(role: Role) {
  sessionStorage.setItem(
    STORAGE_KEYS.session,
    JSON.stringify({ accessToken: 'demo', expiresAt: new Date(Date.now() + 3600000).toISOString(), user: demoUsers[role], isDemo: true }),
  )
}

/** Renders one screen with the app's providers, at a route */
export function renderScreen(
  ui: ReactElement,
  { path = '/', at = path, locale = 'ru' }: { path?: string; at?: string; locale?: Locale } = {},
) {
  localStorage.setItem(STORAGE_KEYS.locale, locale)
  return render(
    <MotionConfig reducedMotion="always">
      <I18nProvider>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={[at]}>
              <Routes>
                <Route path={path} element={ui} />
                <Route path="*" element={<p>route: other</p>} />
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </I18nProvider>
    </MotionConfig>,
  )
}
