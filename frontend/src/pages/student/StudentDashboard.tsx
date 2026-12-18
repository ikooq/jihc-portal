import { clockNow } from '@/utils/clock'
import { CalendarClock, GraduationCap, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthProvider'
import { useAsync } from '@/hooks/useAsync'
import { academicService } from '@/services/academic.service'
import { contentService } from '@/services/content.service'
import { Chip, WelcomeBanner } from '@/features/dashboard/WelcomeBanner'
import { NextLessonCard, TodaySchedule } from '@/features/dashboard/LessonWidgets'
import { AnnouncementsWidget, AttendanceCard, AverageCard, EventsWidget, RecentGrades } from '@/features/dashboard/StudentWidgets'
import { focusLesson } from '@/features/schedule/lessonStatus'
import { Stagger, StaggerItem } from '@/components/shared/Reveal'
import { useI18n } from '@/locales'
import { addDays, fmt, toISODate } from '@/utils'

export default function StudentDashboard() {
  const { user } = useAuth()
  const { t } = useI18n()
  const today = toISODate(clockNow())

  // today + next 7 days, so "next lesson" works on weekends / evenings
  const schedule = useAsync(() => academicService.getSchedule({ from: today, to: toISODate(addDays(clockNow(), 7)) }), [today])
  const grades = useAsync(() => academicService.getGrades('sem-1'), [])
  const trend = useAsync(() => academicService.getGradeTrend('sem-1'), [])
  const attendance = useAsync(
    () => academicService.getAttendanceSummary({ from: toISODate(addDays(clockNow(), -30)), to: today }),
    [today],
  )
  const news = useAsync(() => contentService.getAnnouncements({ category: 'all' }), [])
  const events = useAsync(() => contentService.getEvents(), [])

  const todayLessons = schedule.data?.filter((l) => l.date === today)
  const focus = schedule.data ? focusLesson(schedule.data) : null

  return (
    <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      <StaggerItem className="md:col-span-2 lg:col-span-8">
        <WelcomeBanner
          name={user?.firstName ?? ''}
          chips={
            <>
              <Chip icon={<Users />}>
                {t.common.group} {user?.groupName}
              </Chip>
              <Chip icon={<GraduationCap />}>{fmt(t.ui.course, { n: 3 })}</Chip>
              {todayLessons && (
                <Chip icon={<CalendarClock />}>
                  {todayLessons.length} {t.dashboard.pairsToday}
                </Chip>
              )}
            </>
          }
        >
          {focus && (
            <>
              {focus.running ? t.dashboard.nowLesson : t.dashboard.nextLesson}:{' '}
              <span className="font-semibold text-ink">{focus.lesson.subject}</span>, {focus.lesson.start} · {t.common.room} {focus.lesson.room}
            </>
          )}
        </WelcomeBanner>
      </StaggerItem>

      <StaggerItem className="md:col-span-2 lg:col-span-4">
        <NextLessonCard lessons={schedule.data} loading={schedule.loading} />
      </StaggerItem>

      <StaggerItem className="md:col-span-2 lg:col-span-5 lg:row-span-2">
        <TodaySchedule lessons={todayLessons} loading={schedule.loading} to="/app/schedule" />
      </StaggerItem>

      <StaggerItem className="lg:col-span-3">
        <AverageCard grades={grades.data} trend={trend.data} loading={grades.loading} />
      </StaggerItem>

      <StaggerItem className="lg:col-span-4">
        <AttendanceCard summary={attendance.data} loading={attendance.loading} />
      </StaggerItem>

      <StaggerItem className="md:col-span-2 lg:col-span-7">
        <RecentGrades grades={grades.data} loading={grades.loading} />
      </StaggerItem>

      <StaggerItem className="md:col-span-2 lg:col-span-7">
        <AnnouncementsWidget items={news.data} loading={news.loading} />
      </StaggerItem>

      <StaggerItem className="md:col-span-2 lg:col-span-5">
        <EventsWidget items={events.data} loading={events.loading} />
      </StaggerItem>
    </Stagger>
  )
}
