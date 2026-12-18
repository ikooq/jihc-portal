import { motion } from 'motion/react'
import { AlertTriangle, CheckCircle2, Loader2, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { Platform } from '@/types'
import { Button } from '@/components/ui/Button'
import { DemoBadge } from '@/components/ui/Badge'
import { LogoMark } from '@/components/shared/Logo'
import { platformLabel, type SyncProgress as P } from '@/services/integrations.service'
import { cn } from '@/utils'
import { PlatformMark } from './StepPlatforms'
import type { GradeSyncState } from './useGradeSync'

const stateText: Record<P['state'], string> = {
  idle: 'Ожидание',
  queued: 'В очереди',
  sending: 'Отправка…',
  success: 'Успешно (демо)',
  error: 'Ошибка (демо)',
}

function PlatformRow({ p }: { p: P }) {
  const tone = p.state === 'success' ? 'success' : p.state === 'error' ? 'error' : 'primary'
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-[16px] border p-4 transition-colors duration-300',
        tone === 'success' ? 'border-success/25 bg-success-soft/50' : tone === 'error' ? 'border-error/25 bg-error-soft/50' : 'border-line bg-surface',
      )}
    >
      <div className="flex items-center gap-3.5">
        <PlatformMark p={p.platform} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            {platformLabel[p.platform]} <DemoBadge />
          </p>
          <p
            className={cn(
              'mt-0.5 flex items-center gap-1.5 text-[13px] font-medium',
              tone === 'success' ? 'text-success' : tone === 'error' ? 'text-error' : 'text-muted',
            )}
          >
            {p.state === 'success' && <CheckCircle2 className="size-4" />}
            {p.state === 'error' && <AlertTriangle className="size-4" />}
            {(p.state === 'sending' || p.state === 'queued') && <Loader2 className="size-4 animate-spin" />}
            {platformLabel[p.platform]} — {stateText[p.state]}
          </p>
        </div>
        <span className="tabular text-[15px] font-semibold text-ink">{p.progress}%</span>
      </div>
      <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-white/80 ring-1 ring-line-soft">
        <motion.div
          className={cn('h-full rounded-full', tone === 'success' ? 'bg-success' : tone === 'error' ? 'bg-error' : 'bg-accent')}
          animate={{ width: `${p.progress}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>
      {p.result && <p className="mt-2.5 text-[12.5px] text-muted">{p.result.message}</p>}
    </motion.div>
  )
}

/** Animated hub-and-spoke visual while sync runs */
function SyncVisual({ running, platforms }: { running: boolean; platforms: Platform[] }) {
  return (
    <div className="relative mx-auto flex h-[150px] max-w-[460px] items-center justify-between px-6">
      <div className="relative z-10 flex size-[76px] items-center justify-center rounded-[22px] bg-white shadow-lift ring-1 ring-line">
        <LogoMark size={44} />
        {running && <span className="absolute inset-0 rounded-[22px] [animation:pulse-ring_1.4s_ease-out_infinite]" />}
      </div>
      <svg className="absolute inset-x-[100px] top-0 h-full w-[calc(100%-200px)]" viewBox="0 0 200 150" preserveAspectRatio="none" aria-hidden>
        {platforms.map((_, i) => {
          const y = platforms.length === 1 ? 75 : i === 0 ? 38 : 112
          const d = `M0 75 C 80 75, 120 ${y}, 200 ${y}`
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="#C5DCFF" strokeWidth="2" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
              {running && (
                <circle r="4" fill="#2563EB">
                  <animateMotion dur={`${1 + i * 0.3}s`} repeatCount="indefinite" path={d} />
                </circle>
              )}
            </g>
          )
        })}
      </svg>
      <div className="relative z-10 flex flex-col gap-6">
        {platforms.map((p) => (
          <PlatformMark key={p} p={p} size={48} />
        ))}
      </div>
    </div>
  )
}

export function SyncProgress({ s, onNew }: { s: GradeSyncState; onNew: () => void }) {
  const [retrying, setRetrying] = useState(false)
  const job = s.job
  const list = job?.platforms ?? s.platforms.map((platform) => ({ platform, state: 'queued' as const, progress: 0 }))
  const running = !job || job.status === 'running'
  const failed = list.filter((p) => p.state === 'error').map((p) => p.platform)

  return (
    <div>
      <SyncVisual running={running} platforms={list.map((p) => p.platform)} />

      <div className="mt-2 mb-6 text-center">
        <h3 className="text-[20px] font-semibold tracking-[-0.02em]">
          {running
            ? 'Синхронизация оценок…'
            : job?.status === 'completed'
              ? 'Оценки отправлены'
              : job?.status === 'partial'
                ? 'Отправлено частично'
                : 'Отправка не выполнена'}
        </h3>
        <p className="mt-1 text-[13.5px] text-muted">
          {s.subjectName} · {s.groupName} · {s.stats.filled} оценок · демонстрационный режим
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {list.map((p) => (
          <PlatformRow key={p.platform} p={p} />
        ))}
      </div>

      {!running && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-col gap-3 border-t border-line-soft pt-5 sm:flex-row sm:justify-end">
          {failed.length > 0 && (
            <Button
              variant="danger"
              loading={retrying}
              icon={<RotateCcw className="size-4" />}
              onClick={async () => {
                setRetrying(true)
                await s.retry(failed)
                setRetrying(false)
              }}
            >
              Повторить в {failed.map((p) => platformLabel[p]).join(', ')}
            </Button>
          )}
          <Button variant={failed.length ? 'outline' : 'primary'} icon={<Plus className="size-4" />} onClick={onNew}>
            Новая ведомость
          </Button>
        </motion.div>
      )}
    </div>
  )
}
