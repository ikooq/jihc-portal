import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight } from 'lucide-react'
import type { WorkType } from '@/types'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Input'
import { workTypeLabel } from '@/locales/enums'
import { useI18n } from '@/locales'
import type { GradeSyncState } from './useGradeSync'

const workTypes: WorkType[] = ['lab', 'quiz', 'current', 'homework', 'project', 'midterm', 'exam']

const schema = z.object({
  groupId: z.string().min(1, 'Выберите группу'),
  subjectId: z.string().min(1, 'Выберите дисциплину'),
  date: z.string().min(10, 'Укажите дату'),
  workType: z.enum(['current', 'quiz', 'lab', 'project', 'midterm', 'exam', 'homework']),
  maxScore: z.coerce.number().int('Целое число').min(1, 'Минимум 1').max(100, 'Максимум 100'),
  title: z.string().max(80).optional(),
})
type FormIn = z.input<typeof schema>
type FormOut = z.output<typeof schema>

export function StepParams({ s }: { s: GradeSyncState }) {
  const { locale } = useI18n()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(schema), defaultValues: s.params })

  const groupId = watch('groupId')
  const subjects = s.subjects.filter((x) => !groupId || x.groupIds.includes(groupId))

  const submit = handleSubmit((v) => {
    s.setParams({ ...v, title: v.title ?? '' })
    s.setStep('grades')
  })

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Field label="Группа" htmlFor="gs-group" error={errors.groupId?.message}>
        <Select
          id="gs-group"
          aria-invalid={!!errors.groupId}
          {...register('groupId', {
            onChange: (e) => {
              const ok = s.subjects.find((x) => x.id === watch('subjectId'))?.groupIds.includes(e.target.value)
              if (!ok) setValue('subjectId', '')
            },
          })}
        >
          <option value="">Выберите группу</option>
          {s.groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} · {g.studentsCount} студентов
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Дисциплина" htmlFor="gs-subject" error={errors.subjectId?.message}>
        <Select id="gs-subject" aria-invalid={!!errors.subjectId} {...register('subjectId')} disabled={!groupId}>
          <option value="">{groupId ? 'Выберите дисциплину' : 'Сначала выберите группу'}</option>
          {subjects.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Дата" htmlFor="gs-date" error={errors.date?.message}>
        <Input id="gs-date" type="date" {...register('date')} />
      </Field>
      <Field label="Тип работы" htmlFor="gs-type">
        <Select id="gs-type" {...register('workType')}>
          {workTypes.map((w) => (
            <option key={w} value={w}>
              {workTypeLabel[locale][w]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Максимальный балл" htmlFor="gs-max" error={errors.maxScore?.message} hint="Шкала 1–100">
        <Input id="gs-max" type="number" inputMode="numeric" min={1} max={100} aria-invalid={!!errors.maxScore} {...register('maxScore')} />
      </Field>
      <Field label="Название работы" htmlFor="gs-title" hint="Необязательно, например «Лабораторная №7»">
        <Input id="gs-title" placeholder="Лабораторная работа №7" {...register('title')} />
      </Field>
      <div className="flex justify-end md:col-span-2">
        <Button type="submit" iconRight={<ArrowRight className="size-4" />}>
          К вводу оценок
        </Button>
      </div>
    </form>
  )
}
