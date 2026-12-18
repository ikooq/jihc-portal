import { BadgeCheck, Building2, Mail, ShieldCheck, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthProvider'
import { Card, CardHeader } from '@/components/ui/Card'
import { DemoBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/shared/Avatar'
import { useI18n } from '@/locales'

export default function ProfilePage() {
  const { user, session } = useAuth()
  const { t } = useI18n()
  if (!user) return null
  const name = [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ')

  const rows = [
    [<Mail key="m" />, t.auth.email, user.email],
    [<BadgeCheck key="r" />, 'Роль', t.auth.roles[user.role][0]],
    user.groupName && [<Users key="g" />, t.common.group, user.groupName],
    user.department && [<Building2 key="d" />, 'Отделение', user.department],
    user.position && [<Building2 key="p" />, 'Должность', user.position],
  ].filter(Boolean) as [React.ReactNode, string, string][]

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="relative overflow-hidden p-6 text-center">
        <div className="bg-hero absolute inset-x-0 top-0 h-28" aria-hidden>
          <div className="grid-bg absolute inset-0" />
        </div>
        <div className="relative pt-10">
          <div className="mx-auto w-fit rounded-full bg-white p-1.5 shadow-card">
            <Avatar name={`${user.firstName} ${user.lastName}`} size={92} />
          </div>
          <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">{name}</h2>
          <p className="mt-1 text-[14px] text-muted">{t.auth.roles[user.role][0]}</p>
          {session?.isDemo && <DemoBadge className="mt-3" label="Demo account" />}
        </div>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader title="Личные данные" subtitle="Данные синхронизируются с учётной записью колледжа" />
          <dl className="divide-y divide-line-soft px-5 pb-2">
            {rows.map(([icon, k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3.5 text-[14px]">
                <dt className="flex items-center gap-2.5 text-muted [&_svg]:size-4 [&_svg]:text-faint">
                  {icon}
                  {k}
                </dt>
                <dd className="truncate text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="text-[13.5px] leading-relaxed text-muted">
            Изменение личных данных и пароля выполняется через учётную запись колледжа. Права доступа определяются сервером и не зависят от
            интерфейса.
          </p>
        </Card>
      </div>
    </div>
  )
}
