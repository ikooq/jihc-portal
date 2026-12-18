import { motion } from 'motion/react'
import { ArrowRight, PlayCircle } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { GlassFan } from '@/components/shared/GlassFan'
import { useI18n } from '@/locales'

const ease = [0.22, 1, 0.36, 1] as const

export function Hero() {
  const { t } = useI18n()
  return (
    <section id="top" className="relative overflow-hidden bg-hero pt-[calc(var(--header-h)+24px)]">
      {/* engineering grid */}
      <div className="grid-bg grid-fade absolute inset-0" aria-hidden />
      {/* hairlines */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c5dcff] to-transparent" aria-hidden />

      <div className="relative mx-auto grid max-w-[1240px] items-center gap-6 px-5 pb-16 md:px-8 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-[1.05fr_1fr] lg:pb-10">
        <div className="relative z-10 pt-8 lg:pt-0">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="mb-6 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase"
          >
            {t.landing.heroEyebrow}
          </motion.p>


          <h1 className="text-[clamp(44px,7.2vw,88px)] leading-[0.98] font-semibold tracking-[-0.045em] text-ink">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05, ease }}
            >
              {t.landing.heroTitle1}
            </motion.span>
            <motion.span
              className="text-gradient block pb-[0.08em]"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease }}
            >
              {t.landing.heroTitle2}
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease }}
            className="mt-6 max-w-[460px] text-[clamp(16px,1.5vw,19px)] leading-relaxed text-muted"
          >
            {t.landing.heroText}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38, ease }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <ButtonLink to="/login" size="lg" iconRight={<ArrowRight className="size-[18px]" />}>
              {t.landing.ctaLogin}
            </ButtonLink>
            <ButtonLink to="/login?demo=1" size="lg" variant="glass" icon={<PlayCircle className="size-[18px] text-primary" />}>
              {t.landing.ctaDemo}
            </ButtonLink>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-8 flex items-center gap-2 text-[13px] font-medium text-muted"
          >
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-bright/60" />
              <span className="relative size-2 rounded-full bg-bright" />
            </span>
            {t.landing.heroNote}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.1, ease }}
          className="relative -mx-5 h-[400px] sm:h-[520px] lg:mx-0 lg:h-[620px]"
        >
{/* side annotation, Swiss-style */}
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="absolute top-[12%] left-0 z-10 hidden border-l border-line pl-4 text-[13px] leading-[1.6] text-muted xl:block"
          >
            {t.landing.heroWords.map((w) => (
              <li key={w}>{w}</li>
            ))}
            <li aria-hidden className="mt-3 h-px w-16 bg-line" />
          </motion.ul>
          <GlassFan className="origin-center scale-[0.66] sm:scale-90 lg:scale-105" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="absolute right-8 bottom-10 hidden max-w-[130px] border-l border-line pl-4 text-[13px] leading-snug text-muted lg:block"
        >
          {t.landing.heroAside}
        </motion.p>
      </div>
    </section>
  )
}
