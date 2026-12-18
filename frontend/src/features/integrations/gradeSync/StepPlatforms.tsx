import { ArrowLeft, ArrowRight, Check, FlaskConical, ShieldCheck } from 'lucide-react'
import type { Platform } from '@/types'
import { Button } from '@/components/ui/Button'
import { DemoBadge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Input'
import { platformLabel } from '@/services/integrations.service'
import { cn } from '@/utils'
import type { GradeSyncState } from './useGradeSync'

const desc: Record<Platform, string> = {
  edupage: 'Электронный журнал EduPage',
  smartnation: 'Платформа SmartNation',
}

export function PlatformMark({ p, size = 44 }: { p: Platform; size?: number }) {
  return (
    <span
      className={cn('flex shrink-0 items-center justify-center rounded-[12px] font-bold text-white', p === 'edupage' ? 'bg-ink' : 'bg-deep')}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {platformLabel[p][0]}
    </span>
  )
}

export function StepPlatforms({ s }: { s: GradeSyncState }) {
  const toggle = (p: Platform) =>
    s.setPlatforms((list) => (list.includes(p) ? list.filter((x) => x !== p) : [...list, p]))

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {(['edupage', 'smartnation'] as Platform[]).map((p) => {
          const on = s.platforms.includes(p)
          return (
            <button
              key={p}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(p)}
              className={cn(
                'relative flex items-center gap-4 rounded-[16px] border-2 p-4 text-left transition-all duration-200',
                on ? 'border-primary bg-ice/60 shadow-card' : 'border-line bg-surface hover:border-[#c3d5f1]',
              )}
            >
              <PlatformMark p={p} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[16px] font-semibold text-ink">
                  {platformLabel[p]} <DemoBadge />
                </span>
                <span className="mt-0.5 block text-[13px] text-muted">{desc[p]}</span>
              </span>
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-[8px] border-2 transition-colors',
                  on ? 'border-primary bg-primary text-white' : 'border-[#c7d2e2]',
                )}
              >
                {on && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-[14px] border border-dashed border-primary/30 bg-ice/40 p-4 text-[13.5px] leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
        <p>
          <span className="font-semibold text-ink">Демонстрационный режим.</span> Официальные API EduPage и SmartNation не подключены. Отправка
          имитируется сервисом mock-интеграции: данные никуда не передаются, логины и пароли сторонних платформ не запрашиваются.
        </p>
      </div>

      <div className="mt-4 rounded-[14px] border border-line-soft p-4">
        <p className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-ink">
          <FlaskConical className="size-4 text-warning" /> Сценарий для презентации
        </p>
        <Checkbox
          checked={s.failPlatform === 'smartnation'}
          onChange={(v) => s.setFailPlatform(v ? 'smartnation' : null)}
          label="Имитировать сбой SmartNation"
          description="Покажет частичную ошибку и повторную отправку только в эту систему."
        />
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-line-soft pt-5 sm:flex-row sm:justify-between">
        <Button variant="outline" icon={<ArrowLeft className="size-4" />} onClick={() => s.setStep('grades')}>
          Оценки
        </Button>
        <Button disabled={s.platforms.length === 0} iconRight={<ArrowRight className="size-4" />} onClick={() => s.setStep('review')}>
          Предпросмотр
        </Button>
      </div>
    </div>
  )
}
