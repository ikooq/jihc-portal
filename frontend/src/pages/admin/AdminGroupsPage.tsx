import { Layers, Users } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/admin.service'
import { Card, CardHeader } from '@/components/ui/Card'
import { SkeletonRows } from '@/components/ui/Feedback'
import { useI18n } from '@/locales'
import { fmt } from '@/utils'

export default function AdminGroupsPage() {
  const { t } = useI18n()
  const groups = useAsync(() => adminService.getGroups(), [])
  const subjects = useAsync(() => adminService.getSubjects(), [])

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card className="overflow-hidden">
        <CardHeader icon={<Users />} title={t.ui.groups} subtitle={groups.data ? fmt(t.admin.groupsCount, { n: groups.data.length }) : undefined} />
        {groups.loading ? (
          <SkeletonRows className="p-5" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-[14px]">
              <thead>
                <tr className="border-y border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">{t.common.group}</th>
                  <th className="px-3 py-3">{t.admin.specialty}</th>
                  <th className="px-3 py-3 text-center">{t.admin.courseCol}</th>
                  <th className="px-5 py-3 text-right">{t.admin.studentsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {groups.data?.map((g) => (
                  <tr key={g.id} className="hover:bg-bg">
                    <td className="px-5 py-3.5 font-semibold">{g.name}</td>
                    <td className="px-3 py-3.5 text-muted">{g.specialty}</td>
                    <td className="tabular px-3 py-3.5 text-center">{g.course}</td>
                    <td className="tabular px-5 py-3.5 text-right font-medium">{g.studentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <CardHeader icon={<Layers />} title={t.ui.subjects} subtitle={subjects.data ? fmt(t.admin.subjectsCount, { n: subjects.data.length }) : undefined} />
        {subjects.loading ? (
          <SkeletonRows className="p-5" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-[14px]">
              <thead>
                <tr className="border-y border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">{t.ui.subject}</th>
                  <th className="px-3 py-3">{t.ui.groups}</th>
                  <th className="px-5 py-3 text-right">{t.admin.hoursCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {subjects.data?.map((s) => (
                  <tr key={s.id} className="hover:bg-bg">
                    <td className="px-5 py-3.5 font-medium">{s.name}</td>
                    <td className="px-3 py-3.5 text-muted">
                      {s.groupIds.map((id) => groups.data?.find((g) => g.id === id)?.name).filter(Boolean).join(', ')}
                    </td>
                    <td className="tabular px-5 py-3.5 text-right">{s.hoursPerWeek}</td>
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
