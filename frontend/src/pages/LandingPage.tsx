import { LandingHeader } from '@/features/landing/LandingHeader'
import { Hero } from '@/features/landing/Hero'
import { Features } from '@/features/landing/Features'
import { Roles } from '@/features/landing/Roles'
import { Integrations } from '@/features/landing/Integrations'
import { MobileShowcase } from '@/features/landing/MobileShowcase'
import { Footer } from '@/features/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-svh bg-bg">
      <LandingHeader />
      <main>
        <Hero />
        <Features />
        <Roles />
        <Integrations />
        <MobileShowcase />
      </main>
      <Footer />
    </div>
  )
}
