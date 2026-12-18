import { LandingHeader } from '@/features/landing/LandingHeader'
import { Hero } from '@/features/landing/Hero'
import { Features } from '@/features/landing/Features'
import { Roles } from '@/features/landing/Roles'
import { Integrations } from '@/features/landing/Integrations'
import { MobileShowcase } from '@/features/landing/MobileShowcase'
import { Footer } from '@/features/landing/Footer'
import { Facts } from '@/features/landing/Facts'
import { Cta } from '@/features/landing/Cta'
import { Faq } from '@/features/landing/Faq'
import { Intro, useIntro } from '@/features/landing/Intro'

export default function LandingPage() {
  const intro = useIntro()
  return (
    <div className="relative min-h-svh bg-bg">
      {/* Swiss frame: hairlines along the content column, as in the reference */}
      <div className="pointer-events-none absolute inset-0 z-[1] hidden xl:block" aria-hidden>
        <div className="mx-auto h-full max-w-[1240px] border-x border-line/60" />
      </div>
      <Intro visible={intro.visible} onDone={intro.done} />
      <LandingHeader />
      <main>
        {/* remount after the intro so the hero entrance plays in view */}
        <Hero key={intro.visible ? 'behind-intro' : 'live'} />
        <Facts />
        <Features />
        <Roles />
        <Integrations />
        <MobileShowcase />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  )
}
