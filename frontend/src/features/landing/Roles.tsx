import { Check, GraduationCap, Presentation } from 'lucide-react'
import type { ReactNode } from 'react'
import { Reveal } from '@/components/shared/Reveal'
import { useI18n } from '@/locales'
import { cn } from '@/utils'

function RoleCard({ id, icon, title, points, accent }: { id: string; icon: ReactNode; title: string; points: string[]; accent?: boolean }) {
  return (
    <div
      id={id}
      className={cn(
        'relative scroll-mt-24 overflow-hidden rounded-[22px] p-7 md:p-9',
        accent ? 'bg-accent text-white shadow-glow' : 'border border-line/80 bg-surface shadow-card',
      )}
    >
      {accent && <div className="grid-bg absolute inset-0 opacity-30 invert" aria-hidden />}
      <div className="relative">
        <span
          className={cn(
            'mb-10 flex size-12 items-center justify-center rounded-[14px] [&_svg]:size-6',
            accent ? 'bg-white/15 text-white ring-1 ring-white/30' : 'bg-ice text-primary',
          )}
        >
          {icon}
        </span>
        <h3 className="text-[clamp(24px,2.6vw,32px)] font-semibold tracking-[-0.03em]">{title}</h3>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {points.map((p) => (
            <li key={p} className={cn('flex items-start gap-2.5 text-[15px]', accent ? 'text-white/90' : 'text-ink')}>
              <span
                className={cn(
                  'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full',
                  accent ? 'bg-white/20' : 'bg-ice text-primary',
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Roles() {
  const { t } = useI18n()
  return (
    <section className="py-8 md:py-12">
      <div className="mx-auto grid max-w-[1240px] gap-5 px-5 md:px-8 lg:grid-cols-2">
        <Reveal>
          <RoleCard id="students" icon={<GraduationCap />} title={t.landing.studentsTitle} points={t.landing.studentsPoints} />
        </Reveal>
        <Reveal delay={0.08}>
          <RoleCard id="teachers" icon={<Presentation />} title={t.landing.teachersTitle} points={t.landing.teachersPoints} accent />
        </Reveal>
      </div>
    </section>
  )
}
