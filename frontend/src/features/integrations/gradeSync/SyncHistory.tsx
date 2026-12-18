import { History } from 'lucide-react'
import type { GradeSyncRecord } from '@/types'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/Feedback'
import { platformLabel } from '@/services/integrations.service'
import { useI18n } from '@/locales'
import { workTypeLabel } from '@/locales/enums'
import { cn, relativeTime } from '@/utils'

export function SyncHistory({ items, limit = 6 }: { items: GradeSyncRecord[]; limit?: number }) {
  const { locale } = useI18n()
  return (
    <Card>
      <CardHeader icon={<History />} title="История отправок" subtitle="Демонстрационные синхронизации" />
      <div className="px-3 pb-3">
        {items.length === 0 ? (
          <EmptyState title="Отправок пока не было" text="После первой синхронизации здесь появится журнал операций." />
        ) : (
          <ul className="space-y-1">
            {items.slice(0, limit).map((h) => (
              <li key={h.id} className="rounded-[12px] px-2.5 py-2.5 hover:bg-bg">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13.5px] leading-snug font-semibold text-ink">
                    {h.subjectName} · {h.groupName}
                  </p>
                  <span className="shrink-0 text-[11.5px] text-faint">{relativeTime(h.createdAt, locale)}</span>
                </div>
                <p className="mt-0.5 text-[12px] text-muted">
                  {workTypeLabel[locale][h.workType]} · {h.studentsCount} оценок
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {h.results.map((r) => (
                    <span
                      key={r.platform}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
                        r.state === 'success' ? 'bg-success-soft text-success' : 'bg-error-soft text-error',
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {platformLabel[r.platform]}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
