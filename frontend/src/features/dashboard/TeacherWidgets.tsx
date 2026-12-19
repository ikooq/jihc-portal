import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpenCheck, ClipboardCheck, Layers, Megaphone, RefreshCcw, Send, Users } from 'lucide-react'
import type { GradeSyncRecord, Group, IntegrationStatus, Subject } from '@/types'
import { Card, CardHeader } from '@/components/ui/Card'
import { DemoBadge } from '@/components/ui/Badge'
import { SkeletonRows } from '@/components/ui/Feedback'
import { ButtonLink } from '@/components/ui/Button'
import { PlatformMark } from '@/features/integrations/gradeSync/StepPlatforms'
import { platformLabel } from '@/services/integrations.service'
import { useI18n } from '@/locales'
import { fmt, relativeTime } from '@/utils'

export function QuickActions() {
  const { t } = useI18n()
  const actions = [
    { to: '/app/teacher/journal', label: t.dashboard.openJournal, icon: BookOpenCheck },
    { to: '/app/teacher/attendance', label: t.dashboard.markAttendance, icon: ClipboardCheck },
    { to: '/app/teacher/grade-sync', label: t.dashboard.syncGrades, icon: Send, accent: true },
    { to: '/app/announcements?new=1', label: t.dashboard.newAnnouncement, icon: Megaphone },
  ]
  return (
    <Card className="@container h-full p-5">
      <p className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em]">{t.dashboard.quickActions}</p>
      {/* two tiles a row when the card is wide enough, otherwise one row per action */}
      <div className="grid grid-cols-1 gap-2 @[19rem]:grid-cols-2 @[19rem]:gap-2.5">
        {actions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className={
              'group flex items-center gap-3 rounded-[14px] px-3.5 py-3 transition-all duration-200 hover:-translate-y-0.5 @[19rem]:min-h-[96px] @[19rem]:flex-col @[19rem]:items-stretch @[19rem]:justify-between @[19rem]:gap-0 @[19rem]:py-3.5 ' +
              (a.accent ? 'bg-accent text-white shadow-glow' : 'border border-line-soft bg-bg hover:border-[#cddcf2] hover:bg-surface hover:shadow-card')
            }
          >
            <span className="flex shrink-0 items-start justify-between @[19rem]:w-full">
              <a.icon className={'size-5 ' + (a.accent ? 'text-white' : 'text-primary')} />
              <ArrowUpRight className="hidden size-4 shrink-0 opacity-40 transition-opacity group-hover:opacity-100 @[19rem]:block" />
            </span>
            <span className="flex-1 text-[13px] leading-tight font-semibold hyphens-auto @[19rem]:flex-none">{a.label}</span>
            <ArrowUpRight className="size-4 shrink-0 opacity-40 transition-opacity group-hover:opacity-100 @[19rem]:hidden" />
          </Link>
        ))}
      </div>
    </Card>
  )
}

export function IntegrationCenter({ status, history }: { status?: IntegrationStatus[]; history?: GradeSyncRecord[] }) {
  const { t, locale } = useI18n()
  const last = history?.[0]
  return (
    <Card className="@container h-full">
      <CardHeader icon={<RefreshCcw />} title={t.dashboard.integrationCenter} action={<DemoBadge />} />
      <div className="space-y-2.5 px-5">
        {(status ?? []).map((s) => (
          <div key={s.platform} className="flex items-center gap-3 rounded-[13px] border border-line-soft p-3">
            <PlatformMark p={s.platform} size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">{platformLabel[s.platform]}</p>
              <p className="text-[12px] text-muted">
                {t.dashboard.lastSync}: {s.lastSyncAt ? relativeTime(s.lastSyncAt, locale) : t.dashboard.never}
              </p>
            </div>
            {/* the card header already says Demo; in a narrow card keep only the status dot */}
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-success" title="Demo">
              <span className="size-1.5 rounded-full bg-success" />
              <span className="hidden @[20rem]:inline">Demo</span>
            </span>
          </div>
        ))}
      </div>
      <div className="p-5">
        {last && (
          <p className="mb-3 truncate text-[12.5px] text-muted">
            {fmt(t.sync.lastSyncLabel, { subject: last.subjectName, group: last.groupName })}
          </p>
        )}
        <ButtonLink to="/app/teacher/grade-sync" className="w-full" icon={<Send className="size-4" />}>
          {t.sync.openGradeSync}
        </ButtonLink>
      </div>
    </Card>
  )
}

export function MyGroups({ groups, loading }: { groups?: Group[]; loading: boolean }) {
  const { t } = useI18n()
  return (
    <Card className="h-full">
      <CardHeader icon={<Users />} title={t.dashboard.myGroups} subtitle={groups ? `${groups.length}` : undefined} to="/app/teacher/journal" toLabel={t.nav.journal} />
      <div className="grid gap-2.5 px-5 pb-5 sm:grid-cols-2">
        {loading ? (
          <SkeletonRows rows={2} className="sm:col-span-2" />
        ) : (
          groups?.map((g) => (
            <Link
              key={g.id}
              to={`/app/teacher/journal?group=${g.id}`}
              className="group rounded-[14px] border border-line-soft p-3.5 transition-all hover:border-[#cddcf2] hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold tracking-[-0.01em]">{g.name}</span>
                <span className="rounded-md bg-ice px-1.5 py-0.5 text-[11.5px] font-semibold text-deep">{fmt(t.ui.course, { n: g.course })}</span>
              </div>
              <p className="mt-1 truncate text-[12.5px] text-muted">{g.specialty}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
                <Users className="size-3.5 text-faint" /> {g.studentsCount} {t.dashboard.students}
              </p>
            </Link>
          ))
        )}
      </div>
    </Card>
  )
}

export function MySubjects({ subjects, groups, loading }: { subjects?: Subject[]; groups?: Group[]; loading: boolean }) {
  const { t } = useI18n()
  return (
    <Card className="h-full">
      <CardHeader icon={<Layers />} title={t.dashboard.mySubjects} />
      <ul className="px-5 pb-4">
        {loading ? (
          <SkeletonRows rows={3} />
        ) : (
          subjects?.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 border-b border-line-soft py-3 last:border-0">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium">{s.name}</p>
                <p className="text-[12.5px] text-muted">
                  {s.groupIds.map((id) => groups?.find((g) => g.id === id)?.name).filter(Boolean).join(', ')}
                </p>
              </div>
              <span className="tabular shrink-0 text-[12.5px] text-muted">{fmt(t.ui.hoursWeek, { n: s.hoursPerWeek })}</span>
            </li>
          ))
        )}
      </ul>
    </Card>
  )
}
