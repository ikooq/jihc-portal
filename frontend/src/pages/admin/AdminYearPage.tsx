import { useState } from 'react'
import { ArrowRight, Archive, CheckCircle2, GraduationCap } from 'lucide-react'
import type { YearResult } from '@/types'
import { useAsync } from '@/hooks/useAsync'
import { yearService } from '@/services/year.service'
import { Card, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { SkeletonRows } from '@/components/ui/Feedback'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/locales'
import { fmt, formatDate } from '@/utils'

export default function AdminYearPage() {
  const { t, locale } = useI18n()
  const toast = useToast()
  const preview = useAsync(() => yearService.getPreview(), [])
  const [asking, setAsking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<YearResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const p = preview.data
  const moving = p?.groups.filter((g) => !g.graduates) ?? []
  const leaving = p?.groups.filter((g) => g.graduates) ?? []

  const apply = async () => {
    setSaving(true)
    setError(null)
    try {
      const r = await yearService.applyTransition()
      setResult(r)
      setAsking(false)
      toast({ kind: 'success', title: fmt(t.year.doneTitle, { year: r.toYear }) })
      preview.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  if (!p) {
    return (
      <Card className="p-5">
        <SkeletonRows rows={5} />
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-ice text-deep">
            <GraduationCap className="size-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[19px] font-semibold">{fmt(t.year.title, { year: p.toYear })}</h2>
            <p className="mt-1 max-w-3xl text-[14px] leading-relaxed text-muted">{t.year.intro}</p>
            <p className="mt-2 text-[13px] text-muted">{t.year.firstYears}</p>
          </div>
        </div>
      </Card>

      {p.done ? (
        <Card className="flex items-start gap-3 border-[#bfe6cf] p-5">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
          <div>
            <p className="font-semibold">{fmt(t.year.doneTitle, { year: p.toYear })}</p>
            <p className="text-[13.5px] text-muted">{t.year.doneText}</p>
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader title={t.nav.groups} subtitle={t.year.graduatesHint} icon={<GraduationCap />} />
          <div className="overflow-x-auto px-5 pb-5">
            <table className="w-full min-w-[480px] text-left text-[14px]">
              <thead className="text-[12.5px] text-muted">
                <tr className="border-b border-line">
                  <th className="py-2.5 pr-3 font-medium">{t.year.group}</th>
                  <th className="py-2.5 pr-3 font-medium">{t.year.specialty}</th>
                  <th className="py-2.5 pr-3 font-medium">{t.year.next}</th>
                  <th className="py-2.5 font-medium tabular">{t.year.students}</th>
                </tr>
              </thead>
              <tbody>
                {p.groups.map((g) => {
                  return (
                    <tr key={g.groupId} className="border-b border-line-soft last:border-0">
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{g.name}</p>
                        <p className="text-[12.5px] text-muted">{fmt(t.year.courseShort, { n: g.course })}</p>
                      </td>
                      <td className="py-3 pr-3 text-muted">{g.specialty}</td>
                      <td className="py-3 pr-3">
                        {g.graduates ? (
                          <Badge tone="warning">
                            <Archive className="mr-1 inline size-3.5" />
                            {t.year.archive}
                          </Badge>
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            <ArrowRight className="size-4 text-muted" />
                            <span className="font-semibold">{g.nextName}</span>
                            <span className="text-[12.5px] text-muted">{fmt(t.year.courseShort, { n: g.nextCourse })}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 tabular">{g.studentsCount}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap justify-end gap-3">
              {!p.open && (
                <p className="mr-auto self-center text-[13px] text-muted">
                  {fmt(t.year.closed, { date: formatDate(p.opensOn, locale, { day: 'numeric', month: 'long', year: 'numeric' }) })}
                </p>
              )}
              <Button icon={<GraduationCap className="size-4" />} onClick={() => setAsking(true)} disabled={!p.open}>
                {t.year.apply}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {result && (
        <Card>
          <CardHeader title={t.year.resultTitle} icon={<CheckCircle2 />} />
          <ul className="flex flex-wrap gap-2 px-5 pb-5">
            {result.moved.map((m) => (
              <li key={m.from} className="inline-flex items-center gap-1.5 rounded-full bg-ice px-3 py-1 text-[13px] text-deep">
                {m.from} <ArrowRight className="size-3.5" /> <b>{m.to}</b>
              </li>
            ))}
            {result.graduated.map((n) => (
              <li key={n} className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1 text-[13px] text-warning">
                <GraduationCap className="size-3.5" /> {n} · {t.year.graduated}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {p.archived.length > 0 && (
        <Card>
          <CardHeader title={t.year.archived} icon={<Archive />} />
          <ul className="flex flex-wrap gap-2 px-5 pb-5">
            {p.archived.map((a) => (
              <li key={a.name + a.year} className="rounded-full bg-line-soft px-3 py-1 text-[13px] text-muted">
                {a.name} · {a.year}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal
        open={asking}
        onClose={() => setAsking(false)}
        title={fmt(t.year.confirmTitle, { year: p.toYear })}
        description={fmt(t.year.confirmText, {
          moved: moving.map((g) => `${g.name} → ${g.nextName}`).join(', ') || t.year.none,
          graduated: leaving.map((g) => g.name).join(', ') || t.year.none,
        })}
        footer={
          <>
            <Button variant="outline" onClick={() => setAsking(false)}>
              {t.common.cancel}
            </Button>
            <Button onClick={apply} loading={saving}>
              {t.year.confirm}
            </Button>
          </>
        }
      >
        {error && <p className="rounded-[12px] bg-error-soft px-3.5 py-2.5 text-[13px] text-error">{error}</p>}
      </Modal>
    </div>
  )
}
