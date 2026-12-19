import { useState } from 'react'
import { Check, MailOpen, MapPin, X } from 'lucide-react'
import type { Booking, Space } from '@/types'
import { useAsync } from '@/hooks/useAsync'
import { spacesService } from '@/services/spaces.service'
import { activityLook } from '@/features/activities/activityLook'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/locales'
import { cn, fmt, formatDate } from '@/utils'

/**
 * Joint events the tutor's groups are invited to. Accepting keeps the group in the booking;
 * declining takes it out. Hidden when there is nothing to answer.
 */
export function InvitationsCard({ spaces, onAnswered }: { spaces?: Space[]; onAnswered?: () => void }) {
  const { t, locale } = useI18n()
  const toast = useToast()
  const list = useAsync<Booking[]>(() => spacesService.getInvitations(), [])
  const [busy, setBusy] = useState<string | null>(null)

  const answer = async (b: Booking, accept: boolean) => {
    setBusy(b.id)
    try {
      await spacesService.respondInvitation(b.id, accept)
      toast({
        kind: accept ? 'success' : 'info',
        title: accept ? t.tutor.acceptedToast : t.tutor.declinedToast,
        text: `${b.guest?.groupName} · ${t.spaces.activities[b.activity]}, ${b.start}–${b.end}`,
      })
      list.reload()
      onAnswered?.()
    } catch (e) {
      toast({ kind: 'error', title: e instanceof Error ? e.message : String(e) })
    } finally {
      setBusy(null)
    }
  }

  if (!list.data?.length) return null
  return (
    <Card className="border-[#f1d6a4]">
      <CardHeader title={t.tutor.invitations} icon={<MailOpen />} />
      <ul className="space-y-3 px-5 pb-5">
        {list.data.map((b) => {
          const L = activityLook[b.activity]
          const space = spaces?.find((s) => s.id === b.spaceId)?.name ?? t.plan.hiddenSpace
          return (
            <li key={b.id} className="flex flex-col gap-3 rounded-[14px] bg-warning-soft/70 p-3.5 sm:flex-row sm:items-center">
              <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-[12px]', L.tone)}>
                <L.icon className="size-5" strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{fmt(t.tutor.invitedBy, { host: b.groupNames[0], guest: b.guest?.groupName ?? '' })}</p>
                <p className="text-[13px] text-muted">
                  <span className="first-letter:uppercase">
                    {formatDate(b.date, locale, { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                  ,{' '}
                  <span className="tabular">
                    {b.start}–{b.end}
                  </span>{' '}
                  · {t.spaces.activities[b.activity]}
                </p>
                <p className="flex items-center gap-1 text-[12.5px] text-muted">
                  <MapPin className="size-3.5 shrink-0" /> {space} · {fmt(t.tutor.from, { tutor: b.bookedBy })}
                </p>
                {b.note && <p className="mt-0.5 text-[12.5px] text-ink/80">{b.note}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="ghost" icon={<X className="size-4" />} disabled={busy === b.id} onClick={() => answer(b, false)}>
                  {t.tutor.decline}
                </Button>
                <Button size="sm" icon={<Check className="size-4" />} loading={busy === b.id} onClick={() => answer(b, true)}>
                  {t.tutor.accept}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
