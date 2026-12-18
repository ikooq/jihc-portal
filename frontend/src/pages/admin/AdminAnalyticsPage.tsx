import { Activity, AlertTriangle, BarChart3 } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/admin.service'
import { Card, CardHeader } from '@/components/ui/Card'
import { Bar as Meter } from '@/components/ui/Feedback'
import { DemoBadge } from '@/components/ui/Badge'
import { ActivityChart, GroupPerformanceChart } from '@/features/admin/charts'
import { scoreTone } from '@/utils'
import { useI18n } from '@/locales'

export default function AdminAnalyticsPage() {
  const { t } = useI18n()
  const perf = useAsync(() => adminService.getPerformanceByGroup(), [])
  const activity = useAsync(() => adminService.getActivity(), [])
  const sorted = [...(perf.data ?? [])].sort((a, b) => a.attendance - b.attendance)

  return (
    <div className="space-y-5">
      <p className="flex items-center gap-2 text-[14px] text-muted">
        <DemoBadge /> {t.admin.analyticsNote}
      </p>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader icon={<BarChart3 />} title={t.admin.groupsPerf} />
          <div className="h-[320px] px-3 pb-4">{perf.data && <GroupPerformanceChart data={perf.data} />}</div>
        </Card>
        <Card>
          <CardHeader icon={<AlertTriangle />} title={t.admin.curators} subtitle={t.admin.curatorsSub} />
          <ul className="space-y-4 px-5 pb-5">
            {sorted.map((g) => (
              <li key={g.group}>
                <div className="mb-1.5 flex justify-between text-[13.5px]">
                  <span className="font-medium">{g.group}</span>
                  <span className="tabular font-semibold">{g.attendance}%</span>
                </div>
                <Meter value={g.attendance} tone={scoreTone(g.attendance)} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card>
        <CardHeader icon={<Activity />} title={t.admin.activityDays} />
        <div className="h-[300px] px-3 pb-4">{activity.data && <ActivityChart data={activity.data} />}</div>
      </Card>
    </div>
  )
}
