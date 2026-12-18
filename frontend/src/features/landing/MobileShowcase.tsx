import { motion } from 'motion/react'
import { Bell, CalendarDays, Check, Home, MapPin, Megaphone, User } from 'lucide-react'
import { LogoMark } from '@/components/shared/Logo'
import { Reveal } from '@/components/shared/Reveal'
import { useI18n } from '@/locales'
import { SectionHeading } from './Features'

const timeline = [
  { t: '08:30', s: 'Веб-программирование', r: '305', state: 'done' },
  { t: '10:00', s: 'Веб-программирование', r: 'Лаб. 2', state: 'now' },
  { t: '11:50', s: 'Высшая математика', r: '214', state: 'next' },
] as const

/** Pure-CSS phone mockup rendering a miniature of the real student screen */
function Phone() {
  return (
    <div className="relative mx-auto w-[300px] sm:w-[320px]">
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(52,120,255,0.3),transparent_65%)] blur-2xl" aria-hidden />
      <div className="relative rounded-[48px] bg-gradient-to-b from-[#1b2233] to-[#0d1220] p-[10px] shadow-[0_50px_100px_-30px_rgba(23,71,209,0.5),inset_0_0_0_1.5px_rgba(255,255,255,0.12)]">
        <div className="relative h-[620px] overflow-hidden rounded-[39px] bg-bg">
          {/* dynamic island */}
          <div className="absolute top-2.5 left-1/2 z-20 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-[#0d1220]" />
          {/* status bar */}
          <div className="flex h-11 items-end justify-between px-7 pb-1 text-[11px] font-semibold text-ink">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-3.5 rounded-[2px] border border-ink/70" />
            </span>
          </div>
          <div className="space-y-3 px-4 pt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LogoMark size={24} />
                <span className="text-[13px] font-semibold">JIHC Portal</span>
              </div>
              <span className="relative flex size-8 items-center justify-center rounded-full bg-white shadow-xs">
                <Bell className="size-4 text-muted" />
                <span className="absolute top-1.5 right-2 size-1.5 rounded-full bg-error" />
              </span>
            </div>
            <div>
              <p className="text-[11px] text-muted">Пятница, П-22-1</p>
              <p className="text-[19px] font-semibold tracking-[-0.02em]">Доброе утро, Азхар!</p>
            </div>
            <div className="relative overflow-hidden rounded-[18px] bg-accent p-4 text-white shadow-glow">
              <div className="grid-bg absolute inset-0 opacity-25 invert" />
              <p className="relative text-[11px] font-medium text-white/80">Идёт сейчас · до 11:20</p>
              <p className="relative mt-1 text-[15px] font-semibold">Веб-программирование</p>
              <p className="relative mt-2 flex items-center gap-1 text-[11px] text-white/85">
                <MapPin className="size-3" /> Лаб. 2 · Жумабеков Е.С.
              </p>
              <div className="relative mt-3 h-1 rounded-full bg-white/25">
                <motion.div
                  className="h-full rounded-full bg-white"
                  initial={{ width: '10%' }}
                  whileInView={{ width: '58%' }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: 'easeOut' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[14px] bg-white p-3 shadow-xs">
                <p className="text-[10.5px] text-muted">Средний балл</p>
                <p className="tabular mt-0.5 text-[20px] font-semibold">86.4</p>
              </div>
              <div className="rounded-[14px] bg-white p-3 shadow-xs">
                <p className="text-[10.5px] text-muted">Посещаемость</p>
                <p className="tabular mt-0.5 text-[20px] font-semibold text-success">94%</p>
              </div>
            </div>
            <div className="rounded-[16px] bg-white p-3.5 shadow-xs">
              <p className="mb-2.5 text-[12px] font-semibold">Сегодня</p>
              <div className="relative space-y-3 pl-4">
                <span className="absolute top-1 bottom-1 left-[3px] w-px bg-line" />
                {timeline.map((l) => (
                  <div key={l.t} className="relative">
                    <span
                      className={
                        'absolute top-1 -left-4 flex size-[7px] items-center justify-center rounded-full ' +
                        (l.state === 'now' ? 'bg-primary ring-4 ring-primary/15' : l.state === 'done' ? 'bg-[#9fb3d1]' : 'bg-white ring-1 ring-line')
                      }
                    />
                    <p className="tabular text-[10px] text-muted">{l.t}</p>
                    <p className={'text-[12px] font-medium ' + (l.state === 'done' ? 'text-muted' : 'text-ink')}>
                      {l.s} <span className="font-normal text-muted">· {l.r}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* tab bar */}
          <div className="absolute inset-x-3 bottom-3 flex h-14 items-center justify-around rounded-[20px] border border-white bg-white/85 shadow-card backdrop-blur">
            {[Home, CalendarDays, Megaphone, User].map((I, i) => (
              <span key={i} className={'flex size-10 items-center justify-center rounded-xl ' + (i === 0 ? 'bg-ice text-primary' : 'text-faint')}>
                <I className="size-[18px]" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function MobileShowcase() {
  const { t } = useI18n()
  return (
    <section className="py-24 md:py-32">
      <div className="mx-auto grid max-w-[1240px] items-center gap-16 px-5 md:px-8 lg:grid-cols-2">
        <Reveal className="order-2 lg:order-1">
          <Phone />
        </Reveal>
        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow={t.landing.mobileEyebrow}
            title={t.landing.mobileTitle}
            accent={t.landing.mobileTitleAccent}
            text={t.landing.mobileText}
          />
          <Reveal delay={0.1}>
            <ul className="mt-8 space-y-3">
              {t.landing.mobilePoints.map((p) => (
                <li key={p} className="flex items-center gap-3 border-b border-line-soft pb-3 text-[15px] font-medium text-ink last:border-0">
                  <span className="flex size-6 items-center justify-center rounded-full bg-ice text-primary">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
