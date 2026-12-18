import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownUp, Search, Send } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { teacherService } from '@/services/teacher.service'
import { Card } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { ButtonLink } from '@/components/ui/Button'
import { Bar, EmptyState, Skeleton } from '@/components/ui/Feedback'
import { useI18n } from '@/locales'
import { cn, formatDate, scoreTone } from '@/utils'

const cellTone = {
  success: 'text-success',
  primary: 'text-deep',
  warning: 'text-warning',
  error: 'text-error font-semibold',
}

export default function JournalPage() {
  const { t, locale } = useI18n()
  const [params] = useSearchParams()
  const groups = useAsync(() => teacherService.getMyGroups(), [])
  const subjects = useAsync(() => teacherService.getMySubjects(), [])
  const [groupId, setGroupId] = useState(params.get('group') ?? 'g-p221')
  const [subjectId, setSubjectId] = useState('s-web')
  const [q, setQ] = useState('')
  const [sortByAvg, setSortByAvg] = useState(false)

  const available = subjects.data?.filter((s) => s.groupIds.includes(groupId)) ?? []
  // keep the subject valid for the selected group (derived, no effect needed)
  const subject = available.some((s) => s.id === subjectId) ? subjectId : (available[0]?.id ?? subjectId)

  const journal = useAsync(() => teacherService.getJournal(groupId, subject), [groupId, subject])

  const rows = useMemo(() => {
    let r = journal.data?.rows ?? []
    if (q.trim()) r = r.filter((x) => x.fullName.toLowerCase().includes(q.trim().toLowerCase()))
    if (sortByAvg) r = [...r].sort((a, b) => b.average - a.average)
    return r
  }, [journal.data, q, sortByAvg])

  const groupAvg = rows.length ? Math.round(rows.reduce((a, r) => a + r.average, 0) / rows.length) : 0
  const risk = rows.filter((r) => r.average < 60).length

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[200px_260px_minmax(0,1fr)_auto] md:items-end">
        <Select value={groupId} onChange={(e) => setGroupId(e.target.value)} aria-label={t.common.group}>
          {groups.data?.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </Select>
        <Select value={subject} onChange={(e) => setSubjectId(e.target.value)} aria-label={t.ui.subject}>
          {available.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.journal.searchStudent} icon={<Search />} />
        <ButtonLink to="/app/teacher/grade-sync" icon={<Send className="size-4" />}>
          {t.journal.putGrades}
        </ButtonLink>
      </div>

      <div className="grid grid-cols-3 gap-3 md:max-w-xl">
        {[
          [t.journal.studentsCount, rows.length],
          [t.common.average, groupAvg],
          [t.journal.below60, risk],
        ].map(([k, v], i) => (
          <Card key={k as string} className="p-4">
            <p className="text-[12.5px] text-muted">{k}</p>
            <p className={cn('tabular mt-1 text-[24px] font-semibold tracking-[-0.02em]', i === 2 && Number(v) > 0 && 'text-error')}>{v}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        {journal.loading ? (
          <div className="space-y-2 p-5">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState title={t.journal.noStudents} />
        ) : (
          <div className="scrollbar-thin max-h-[calc(100svh-320px)] min-h-[360px] overflow-auto">
            <table className="w-full border-separate border-spacing-0 text-[13.5px]">
              <thead>
                <tr className="text-[12px] font-semibold text-faint">
                  <th className="sticky top-0 left-0 z-30 min-w-[160px] sm:min-w-[220px] border-b border-line bg-surface px-4 py-3 text-left">{t.journal.fullName}</th>
                  {journal.data?.dates.map((d) => (
                    <th key={d} className="tabular sticky top-0 z-20 min-w-[52px] border-b border-line bg-surface px-1 py-3 text-center font-medium">
                      {formatDate(d, locale, { day: '2-digit', month: '2-digit' })}
                    </th>
                  ))}
                  <th className="sticky top-0 right-0 z-30 min-w-[84px] sm:min-w-[120px] border-b border-l border-line bg-surface px-4 py-3 text-right">
                    <button onClick={() => setSortByAvg((v) => !v)} className={cn('inline-flex items-center gap-1 hover:text-ink', sortByAvg && 'text-primary')}>
                      {t.journal.avgShort} <ArrowDownUp className="size-3.5" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.studentId} className="group">
                    <td className="sticky left-0 z-10 border-b border-line-soft bg-surface px-4 py-2.5 group-hover:bg-bg">
                      <span className="tabular mr-2.5 inline-block w-5 text-faint">{i + 1}</span>
                      <span className="font-medium text-ink">{r.fullName}</span>
                    </td>
                    {r.grades.map((g, gi) => (
                      <td key={gi} className="tabular border-b border-line-soft px-1 py-2.5 text-center group-hover:bg-bg">
                        {g === null ? <span className="text-[#c4ccd8]">·</span> : <span className={cellTone[scoreTone(g)]}>{g}</span>}
                      </td>
                    ))}
                    <td className="sticky right-0 z-10 border-b border-l border-line-soft bg-surface px-4 py-2.5 group-hover:bg-bg">
                      <div className="flex items-center justify-end gap-2.5">
                        <Bar value={r.average} tone={scoreTone(r.average)} className="hidden w-12 sm:block" />
                        <span className="tabular w-9 text-right font-semibold">{r.average}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
