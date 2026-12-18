import { useState } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ScorePill } from '@/features/dashboard/StudentWidgets'
import { platformLabel } from '@/services/integrations.service'
import { useI18n } from '@/locales'
import { workTypeLabel } from '@/locales/enums'
import { fmt, formatDate, round1 } from '@/utils'
import { PlatformMark } from './StepPlatforms'
import { rowIssue, type GradeSyncState } from './useGradeSync'

export function StepReview({ s }: { s: GradeSyncState }) {
  const { t, locale } = useI18n()
  const [sending, setSending] = useState(false)
  const ready = s.rows.filter((r) => rowIssue(r, s.params.maxScore) === null)
  const skipped = s.rows.length - ready.length

  const facts = [
    [t.common.group, s.groupName],
    [t.ui.subject, s.subjectName],
    [t.ui.date, formatDate(s.params.date, locale, { day: 'numeric', month: 'long', year: 'numeric' })],
    [t.ui.workType, workTypeLabel[locale][s.params.workType] + (s.params.title ? ` · ${s.params.title}` : '')],
    [t.ui.maxScore, String(s.params.maxScore)],
  ]

  return (
    <div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-4">
          <dl className="divide-y divide-line-soft rounded-[16px] border border-line-soft">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[14px]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-3 gap-2">
            {[
              [t.sync.toSend, ready.length, 'text-ink'],
              [t.sync.skipped, skipped, skipped ? 'text-warning' : 'text-ink'],
              [t.sync.avgCap, round1(s.stats.avg), 'text-primary'],
            ].map(([k, v, c]) => (
              <div key={k as string} className="rounded-[14px] bg-bg p-3">
                <p className="text-[12px] text-muted">{k}</p>
                <p className={`tabular mt-0.5 text-[22px] font-semibold tracking-[-0.02em] ${c}`}>{v}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[16px] border border-line-soft p-4">
            <p className="mb-3 text-[13px] font-semibold text-ink">{t.sync.recipients}</p>
            <div className="space-y-2.5">
              {s.platforms.map((p) => (
                <div key={p} className="flex items-center gap-3">
                  <PlatformMark p={p} size={34} />
                  <span className="flex-1 text-[14px] font-medium">{platformLabel[p]}</span>
                  <Badge tone="primary">{fmt(t.sync.gradesCount, { n: ready.length })}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-[16px] border border-line-soft">
          <div className="flex items-center justify-between border-b border-line-soft bg-bg/70 px-4 py-2.5 text-[12px] font-semibold tracking-wide text-faint uppercase">
            <span>{t.ui.student}</span>
            <span>{t.ui.grade}</span>
          </div>
          <ul className="scrollbar-thin max-h-[380px] divide-y divide-line-soft overflow-y-auto">
            {ready.map((r) => (
              <li key={r.studentId} className="flex items-center gap-3 px-4 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{r.fullName}</p>
                  {r.comment && <p className="truncate text-[12px] text-muted">{r.comment}</p>}
                </div>
                <ScorePill value={r.score!} max={s.params.maxScore} className="h-7 min-w-10 text-[13px]" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-line-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" icon={<ArrowLeft className="size-4" />} onClick={() => s.setStep('platforms')}>
          {t.sync.steps.platforms}
        </Button>
        <Button
          size="lg"
          loading={sending}
          icon={<Send className="size-[18px]" />}
          onClick={async () => {
            setSending(true)
            await s.send()
            setSending(false)
          }}
        >
          {t.sync.send}
        </Button>
      </div>
    </div>
  )
}
