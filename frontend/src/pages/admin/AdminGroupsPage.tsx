import { Layers, Users } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/admin.service'
import { Card, CardHeader } from '@/components/ui/Card'
import { SkeletonRows } from '@/components/ui/Feedback'

export default function AdminGroupsPage() {
  const groups = useAsync(() => adminService.getGroups(), [])
  const subjects = useAsync(() => adminService.getSubjects(), [])

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card className="overflow-hidden">
        <CardHeader icon={<Users />} title="Группы" subtitle={groups.data ? `${groups.data.length} групп` : undefined} />
        {groups.loading ? (
          <SkeletonRows className="p-5" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-[14px]">
              <thead>
                <tr className="border-y border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">Группа</th>
                  <th className="px-3 py-3">Специальность</th>
                  <th className="px-3 py-3 text-center">Курс</th>
                  <th className="px-5 py-3 text-right">Студентов</th>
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
        <CardHeader icon={<Layers />} title="Дисциплины" subtitle={subjects.data ? `${subjects.data.length} дисциплин` : undefined} />
        {subjects.loading ? (
          <SkeletonRows className="p-5" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-[14px]">
              <thead>
                <tr className="border-y border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">Дисциплина</th>
                  <th className="px-3 py-3">Группы</th>
                  <th className="px-5 py-3 text-right">Часов в неделю</th>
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
