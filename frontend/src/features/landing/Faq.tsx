import { Plus } from 'lucide-react'
import { Reveal } from '@/components/shared/Reveal'
import { useI18n } from '@/locales'

/** Questions people actually ask before signing in. Native <details> keeps keyboard and screen readers working. */
export function Faq() {
  const { t } = useI18n()
  return (
    <section id="faq" className="scroll-mt-16 py-24 md:py-32">
      <div className="mx-auto max-w-[860px] px-5 md:px-8">
        <Reveal>
          <h2 className="text-center text-[clamp(30px,4vw,48px)] leading-[1.06] font-semibold tracking-[-0.035em] text-ink">
            {t.landing.faqTitle} <span className="text-gradient">{t.landing.faqTitleAccent}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="mt-12 divide-y divide-line border-y border-line">
          {t.landing.faq.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[17px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:text-[18px] [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="-mt-2 max-w-[680px] pb-6 text-[15.5px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
