import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, CalendarDays, CalendarCheck2, Megaphone, PartyPopper, Workflow } from 'lucide-react'
import { Reveal } from '@/components/shared/Reveal'
import { useI18n } from '@/locales'
import { cn } from '@/utils'

export function SectionHeading({
  eyebrow,
  title,
  accent,
  text,
  align = 'left',
  size = 'md',
}: {
  eyebrow: string
  title: string
  accent: string
  text?: string
  align?: 'left' | 'center'
  size?: 'sm' | 'md'
}) {
  return (
    <Reveal className={cn('max-w-[680px]', align === 'center' && 'mx-auto text-center')}>
      <p className="mb-4 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">{eyebrow}</p>
      <h2
        className={cn(
          'leading-[1.06] font-semibold tracking-[-0.035em] text-ink',
          size === 'sm' ? 'text-[clamp(28px,3vw,36px)]' : 'text-[clamp(30px,4vw,48px)]',
        )}
      >
        {title} <span className="text-gradient">{accent}</span>
      </h2>
      {text && <p className="mt-5 text-[16px] leading-relaxed text-muted md:text-[17px]">{text}</p>}
    </Reveal>
  )
}

function FeatureCard({ icon, title, text, index, wide }: { icon: ReactNode; title: string; text: string; index: number; wide?: boolean }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative overflow-hidden rounded-[20px] border border-line/80 bg-surface/90 p-6 shadow-card backdrop-blur transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[#c9dbf7] hover:shadow-lift md:p-7',
        wide && 'md:col-span-2 lg:col-span-1',
      )}
    >
      <div
        className="pointer-events-none absolute -top-20 -right-20 size-48 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(circle, rgba(91,156,255,0.25), transparent 70%)' }}
      />
      <div className="relative mb-8 flex size-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-ice to-light text-primary ring-1 ring-white transition-transform duration-300 group-hover:scale-105 [&_svg]:size-[22px]">
        {icon}
      </div>
      <p className="tabular mb-2 text-[12px] font-semibold text-faint">0{index + 1}</p>
      <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{text}</p>
    </motion.article>
  )
}

export function Features() {
  const { t } = useI18n()
  const f = t.landing.features
  const items = [
    { icon: <CalendarDays />, d: f.schedule },
    { icon: <BookOpenCheck />, d: f.journal },
    { icon: <CalendarCheck2 />, d: f.attendance },
    { icon: <Megaphone />, d: f.announcements },
    { icon: <PartyPopper />, d: f.life },
    { icon: <Workflow />, d: f.integrations },
  ]
  return (
    <section id="features" className="relative scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
            <SectionHeading
              eyebrow={t.landing.featuresEyebrow}
              title={t.landing.featuresTitle}
              accent={t.landing.featuresTitleAccent}
              size="sm"
            />
            <Reveal delay={0.1}>
              <p className="mt-5 text-[15.5px] leading-relaxed text-muted">{t.landing.featuresText}</p>
              <Link
                to="/login?demo=1"
                className="group mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-primary hover:text-deep"
              >
                {t.landing.featuresMore}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((it, i) => (
              <FeatureCard key={i} index={i} icon={it.icon} title={it.d[0]} text={it.d[1]} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
