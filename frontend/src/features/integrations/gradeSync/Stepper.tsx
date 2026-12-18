import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/utils'
import { STEPS, type Step } from './useGradeSync'

export const stepLabels: Record<Step, string> = {
  params: 'Параметры',
  grades: 'Оценки',
  platforms: 'Платформы',
  review: 'Проверка',
  sync: 'Отправка',
}

export function Stepper({ step, onJump, canJump }: { step: Step; onJump: (s: Step) => void; canJump: (s: Step) => boolean }) {
  const current = STEPS.indexOf(step)
  return (
    <ol className="no-scrollbar flex items-center gap-1 overflow-x-auto">
      {STEPS.map((s, i) => {
        const done = i < current
        const active = i === current
        const enabled = canJump(s) && s !== 'sync'
        return (
          <li key={s} className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={!enabled}
              onClick={() => onJump(s)}
              className={cn(
                'flex h-10 items-center gap-2.5 rounded-[12px] pr-3.5 pl-1.5 text-[13.5px] font-medium transition-colors duration-150',
                active ? 'bg-surface text-ink shadow-card ring-1 ring-line' : done ? 'text-ink hover:bg-white/70' : 'text-faint',
              )}
            >
              <span
                className={cn(
                  'tabular relative flex size-7 items-center justify-center rounded-[9px] text-[12px] font-semibold',
                  active ? 'bg-accent text-white' : done ? 'bg-success-soft text-success' : 'bg-line-soft text-faint',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                {active && (
                  <motion.span
                    className="absolute inset-0 rounded-[9px]"
                    animate={{ boxShadow: ['0 0 0 0 rgba(52,120,255,0.35)', '0 0 0 6px rgba(52,120,255,0)'] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                )}
              </span>
              {stepLabels[s]}
            </button>
            {i < STEPS.length - 1 && <span className={cn('h-px w-5 shrink-0', i < current ? 'bg-success/40' : 'bg-line')} />}
          </li>
        )
      })}
    </ol>
  )
}
