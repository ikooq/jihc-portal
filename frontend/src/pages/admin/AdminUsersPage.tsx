import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, UserPlus } from 'lucide-react'
import type { Role } from '@/types'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/admin.service'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button, IconButton } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Tabs } from '@/components/ui/Tabs'
import { EmptyState, SkeletonRows } from '@/components/ui/Feedback'
import { Avatar } from '@/components/shared/Avatar'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/locales'
import { relativeTime } from '@/utils'

type RoleFilter = Role | 'all'
const PAGE = 12
const statusBadge = {
  active: <Badge tone="success" dot>Активен</Badge>,
  invited: <Badge tone="primary" dot>Приглашён</Badge>,
  blocked: <Badge tone="error" dot>Заблокирован</Badge>,
}

export default function AdminUsersPage() {
  const { t, locale } = useI18n()
  const toast = useToast()
  const [role, setRole] = useState<RoleFilter>('all')
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    const id = setTimeout(() => setSearch(q), 250)
    return () => clearTimeout(id)
  }, [q])
  useEffect(() => setPage(0), [role, search])

  const { data = [], loading } = useAsync(() => adminService.getUsers({ role, search }), [role, search])
  const pages = Math.max(1, Math.ceil(data.length / PAGE))
  const slice = data.slice(page * PAGE, page * PAGE + PAGE)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<RoleFilter>
          value={role}
          onChange={setRole}
          items={[
            { value: 'all', label: 'Все' },
            { value: 'student', label: 'Студенты' },
            { value: 'teacher', label: 'Преподаватели' },
          ]}
        />
        <div className="flex gap-2">
          <div className="flex-1 lg:w-72">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Имя или email" icon={<Search />} />
          </div>
          <Button
            icon={<UserPlus className="size-4" />}
            onClick={() => toast({ kind: 'info', title: 'Приглашение пользователей', text: 'Операция будет доступна после подключения backend API.' })}
          >
            <span className="hidden sm:inline">Пригласить</span>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={8} className="p-5" />
        ) : slice.length === 0 ? (
          <EmptyState title="Пользователи не найдены" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[14px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] font-semibold tracking-wide text-faint uppercase">
                  <th className="px-5 py-3">Пользователь</th>
                  <th className="px-3 py-3">Роль</th>
                  <th className="px-3 py-3">Группа</th>
                  <th className="px-3 py-3">Статус</th>
                  <th className="px-5 py-3 text-right">Последний вход</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {slice.map((u) => (
                  <tr key={u.id} className="transition-colors hover:bg-bg">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.fullName} size={34} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{u.fullName}</p>
                          <p className="truncate text-[12.5px] text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">{t.auth.roles[u.role][0]}</td>
                    <td className="px-3 py-3">{u.group ?? '—'}</td>
                    <td className="px-3 py-3">{statusBadge[u.status]}</td>
                    <td className="px-5 py-3 text-right text-[13px] text-muted">{u.lastSeen ? relativeTime(u.lastSeen, locale) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line-soft px-5 py-3 text-[13px] text-muted">
          <span>
            {data.length ? `${page * PAGE + 1}–${Math.min(data.length, (page + 1) * PAGE)} из ${data.length}` : '0'}
          </span>
          <div className="flex gap-1">
            <IconButton label="Назад" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="disabled:opacity-40">
              <ChevronLeft className="size-4" />
            </IconButton>
            <IconButton label="Вперёд" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="disabled:opacity-40">
              <ChevronRight className="size-4" />
            </IconButton>
          </div>
        </div>
      </Card>
    </div>
  )
}
