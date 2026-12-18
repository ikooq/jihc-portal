import { useState } from 'react'
import { Clock4, Database, Languages, PanelLeft } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/features/auth/AuthProvider'
import { API_BASE_URL, USE_MOCKS } from '@/services/config'
import { disableDemoClock, enableDemoClock, isDemoClock } from '@/utils/clock'
import { useI18n } from '@/locales'

export default function SettingsPage() {
  const { t } = useI18n()
  const { session } = useAuth()
  const toast = useToast()
  const [demoClock, setDemoClock] = useState(isDemoClock())

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-5">
      <Card>
        <CardHeader icon={<Languages />} title={t.landing.language} subtitle="Казахский, русский или английский интерфейс" />
        <div className="px-5 pb-5">
          <LanguageSwitcher />
        </div>
      </Card>

      {session?.isDemo && (
        <Card>
          <CardHeader icon={<Clock4 />} title="Демо-время" subtitle="Для презентации портал работает так, будто сейчас 10:35" />
          <div className="px-5 pb-5">
            <Checkbox
              checked={demoClock}
              onChange={(v) => {
                if (v) enableDemoClock()
                else disableDemoClock()
                setDemoClock(v)
                toast({ kind: 'info', title: v ? 'Демо-время включено' : 'Используется реальное время' })
              }}
              label="Использовать демо-время"
              description="Показывает «текущую пару» в расписании в любое время суток. Работает только в Demo Access."
            />
          </div>
        </Card>
      )}

      <Card>
        <CardHeader icon={<Database />} title="Источник данных" subtitle="Для разработчиков" />
        <dl className="divide-y divide-line-soft px-5 pb-2 text-[14px]">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-muted">Режим</dt>
            <dd>{USE_MOCKS ? <Badge tone="warning">Mock data</Badge> : <Badge tone="success">Live API</Badge>}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-muted">API base URL</dt>
            <dd className="min-w-0 truncate font-mono text-[12.5px]">{API_BASE_URL}</dd>
          </div>
        </dl>
      </Card>

      <Card className="flex items-start gap-3 p-5 text-[13.5px] text-muted">
        <PanelLeft className="mt-0.5 size-5 shrink-0 text-primary" />
        Боковое меню можно свернуть кнопкой внизу панели — выбор сохраняется на этом устройстве.
      </Card>
    </div>
  )
}
