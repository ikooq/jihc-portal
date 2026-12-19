import { Suspense, useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { SidebarContent } from '@/components/navigation/Sidebar'
import { Topbar } from '@/components/navigation/Topbar'
import { titleFor } from '@/components/navigation/navConfig'
import { useAuth } from '@/features/auth/AuthProvider'
import { useI18n } from '@/locales'
import { STORAGE_KEYS } from '@/services/config'
import { cn } from '@/utils'

export default function AppLayout() {
  const { user } = useAuth()
  const { t } = useI18n()
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEYS.sidebar) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sidebar, collapsed ? '1' : '0')
  }, [collapsed])

  // a new page closes the mobile menu (adjusting state during render, no extra effect pass)
  const [shownPath, setShownPath] = useState(pathname)
  if (shownPath !== pathname) {
    setShownPath(pathname)
    setMobileOpen(false)
  }
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  if (!user) return null
  const title = titleFor(pathname, user.role, t)

  return (
    <div className="min-h-svh bg-bg">
      {/* soft ambient light behind the workspace */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-70"
        style={{ background: 'radial-gradient(60% 100% at 70% 0%, rgba(197,220,255,0.55), transparent 70%)' }}
        aria-hidden
      />

      {/* Desktop sidebar */}
      <motion.aside
        className="fixed inset-y-0 left-0 z-40 hidden border-r border-line/70 bg-[#f2f6fd]/80 backdrop-blur-xl lg:block"
        animate={{ width: collapsed ? 76 : 256 }}
        initial={false}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-[#0b1530]/30 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-line bg-[#f2f6fd] shadow-pop lg:hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div
        className={cn(
          'relative transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[256px]',
        )}
      >
        <Topbar title={title} onMenu={() => setMobileOpen(true)} />
        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-16 md:px-8 md:pt-8"
          >
            {/* pages load lazily: keep the shell (sidebar, menu, top bar) on screen while one loads */}
            <Suspense
              fallback={
                <div className="flex min-h-[50vh] items-center justify-center">
                  <span className="size-6 animate-spin rounded-full border-2 border-light border-t-primary" />
                </div>
              }
            >
              {outlet}
            </Suspense>
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
