import { motion } from 'motion/react'
import { useI18n } from '@/locales'

/** Product facts strip. Only verifiable facts about the portal — no invented metrics. */
export function Facts() {
  const { t } = useI18n()
  const f = t.landing.facts
  const items = [f.languages, f.roles, f.systems, f.entry]
  return (
    <section className="border-y border-line/70 bg-surface/60">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 lg:grid-cols-4">
        {items.map(([value, label], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="border-line/70 px-5 py-8 md:px-8 md:py-10 [&:not(:last-child)]:border-r max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b"
          >
            <p className="tabular text-[clamp(36px,4vw,52px)] leading-none font-semibold tracking-[-0.04em] text-ink">{value}</p>
            <p className="mt-3 max-w-[220px] text-[14px] leading-snug text-muted">{label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
