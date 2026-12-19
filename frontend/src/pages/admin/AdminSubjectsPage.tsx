import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/admin.service'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EmptyState, SkeletonRows } from '@/components/ui/Feedback'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/locales'
import { fmt } from '@/utils'

/** Disciplines of the college: who teaches them, in which groups, how many hours a week */
export default function AdminSubjectsPage() {
  const { t } = useI18n()
  const toast = useToast()
  const [q, setQ] = useState('')
  const subjects = useAsync(() => adminService.getSubjects(), [])
  const groups = useAsync(() => adminService.getGroups(), [])

  const groupName = (id: string) => groups.data?.find((g) => g.id === id)?.name ?? ''
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    const groupName = (id: string) => groups.data?.find((g) => g.id === id)?.name ?? ''
    return (subjects.data ?? []).filter(
      (x) =>
        !s ||
        x.name.toLowerCase().includes(s) ||
        x.teacher?.toLowerCase().includes(s) ||
        x.groupIds.some((id) => groupName(id).toLowerCase().includes(s)),
    )
  }, [q, subjects.data, groups.data])

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-[14px] text-muted">{subjects.data ? fmt(t.admin.subjectsCount, { n: subjects.data.length }) : '\u00a0'}</p>
        <div className="flex gap-2">
          <div className="flex-1 lg:w-80">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.admin.subjectSearch} icon={<Search />} />
          </div>
          <Button icon={<Plus className="size-4" />} onClick={() => toast({ kind: 'info', title: t.admin.addSubject, text: t.admin.inviteText })}>
            <span className="hidden sm:inline">{t.admin.addSubject}</span>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {subjects.loading ? (
          <SkeletonRows className="p-5" />
        ) : rows.length === 0 ? (
          <EmptyState title={t.ui.nothingFound} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[14px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">{t.ui.subject}</th>
                  <th className="px-3 py-3">{t.ui.teacher}</th>
                  <th className="px-3 py-3">{t.ui.groups}</th>
                  <th className="px-5 py-3 text-right">{t.admin.hoursCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-bg">
                    <td className="px-5 py-3.5 font-semibold">{s.name}</td>
                    <td className="px-3 py-3.5 text-muted">{s.teacher ?? '—'}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {s.groupIds.map((id) => (
                          <span key={id} className="rounded-full bg-ice px-2.5 py-0.5 text-[12.5px] font-medium text-deep">
                            {groupName(id)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="tabular px-5 py-3.5 text-right font-medium">{s.hoursPerWeek}</td>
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
