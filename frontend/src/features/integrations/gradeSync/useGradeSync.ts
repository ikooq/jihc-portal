import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { GradeSyncParams, GradeSyncRecord, GradeSyncRow, Group, Platform, Student, Subject } from '@/types'
import { teacherService } from '@/services/teacher.service'
import { integrationsService, type SyncJob } from '@/services/integrations.service'
import { STORAGE_KEYS } from '@/services/config'
import { toISODate } from '@/utils'
import { clockNow } from '@/utils/clock'

export const STEPS = ['params', 'grades', 'platforms', 'review', 'sync'] as const
export type Step = (typeof STEPS)[number]

interface Draft {
  params: GradeSyncParams
  rows: GradeSyncRow[]
  platforms: Platform[]
  savedAt: string
}

const emptyParams = (): GradeSyncParams => ({
  groupId: '',
  subjectId: '',
  date: toISODate(clockNow()),
  workType: 'lab',
  maxScore: 100,
  title: '',
})

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.gradeSyncDraft)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

export type RowIssue = 'empty' | 'invalid' | null

export function rowIssue(r: GradeSyncRow, max: number): RowIssue {
  if (r.score === null) return 'empty'
  if (!Number.isFinite(r.score) || r.score < 0 || r.score > max) return 'invalid'
  return null
}

export function useGradeSync() {
  // read the saved draft once, as state, so render never touches a ref
  const [initialDraft] = useState(loadDraft)
  const [step, setStep] = useState<Step>('params')
  const [params, setParams] = useState<GradeSyncParams>(initialDraft?.params ?? emptyParams())
  const [rows, setRows] = useState<GradeSyncRow[]>(initialDraft?.rows ?? [])
  const [platforms, setPlatforms] = useState<Platform[]>(initialDraft?.platforms ?? ['edupage', 'smartnation'])
  const [failPlatform, setFailPlatform] = useState<Platform | null>(null)
  const [savedAt, setSavedAt] = useState<string | null>(initialDraft?.savedAt ?? null)
  const [restored] = useState(() => !!initialDraft?.rows.length)

  const [groups, setGroups] = useState<Group[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loadingStudents, setLoadingStudents] = useState(false)

  const [job, setJob] = useState<SyncJob | null>(null)
  const [history, setHistory] = useState<GradeSyncRecord[]>([])

  /* reference data */
  useEffect(() => {
    teacherService.getMyGroups().then(setGroups)
    teacherService.getMySubjects().then(setSubjects)
    integrationsService.getHistory().then(setHistory)
  }, [])

  /* load roster when group changes (keep restored draft if same group) */
  const lastGroup = useRef(initialDraft?.params.groupId ?? '')
  useEffect(() => {
    if (!params.groupId || params.groupId === lastGroup.current) return
    lastGroup.current = params.groupId
    setLoadingStudents(true)
    teacherService
      .getGroupStudents(params.groupId)
      .then((list: Student[]) =>
        setRows(list.map((s) => ({ studentId: s.id, fullName: s.fullName, score: null, comment: '' }))),
      )
      .finally(() => setLoadingStudents(false))
  }, [params.groupId])

  /* autosave draft (debounced) */
  useEffect(() => {
    if (!params.groupId || step === 'sync') return
    const id = setTimeout(() => {
      const d: Draft = { params, rows, platforms, savedAt: new Date().toISOString() }
      localStorage.setItem(STORAGE_KEYS.gradeSyncDraft, JSON.stringify(d))
      setSavedAt(d.savedAt)
    }, 500)
    return () => clearTimeout(id)
  }, [params, rows, platforms, step])

  const clearDraft = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.gradeSyncDraft)
    setSavedAt(null)
  }, [])

  const reset = useCallback(() => {
    clearDraft()
    setParams(emptyParams())
    setRows([])
    lastGroup.current = ''
    setJob(null)
    setStep('params')
  }, [clearDraft])

  const updateRow = useCallback((i: number, patch: Partial<GradeSyncRow>) => {
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))
  }, [])

  const stats = useMemo(() => {
    const filled = rows.filter((r) => rowIssue(r, params.maxScore) === null)
    const invalid = rows.filter((r) => rowIssue(r, params.maxScore) === 'invalid').length
    const avg = filled.length ? filled.reduce((a, r) => a + (r.score ?? 0), 0) / filled.length : 0
    return { total: rows.length, filled: filled.length, invalid, empty: rows.length - filled.length - invalid, avg }
  }, [rows, params.maxScore])

  const groupName = groups.find((g) => g.id === params.groupId)?.name ?? ''
  const subjectName = subjects.find((s) => s.id === params.subjectId)?.name ?? ''

  /* --- sync --- */
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => void (pollRef.current && clearInterval(pollRef.current)), [])

  const run = useCallback(
    async (targets: Platform[], fail: Platform | null) => {
      setStep('sync')
      const req = {
        params,
        rows: rows.filter((r) => rowIssue(r, params.maxScore) === null),
        platforms: targets,
      }
      const prevDone = job?.platforms.filter((p) => !targets.includes(p.platform)) ?? []
      const { jobId } = await integrationsService.startSync(req, { failPlatform: fail })
      if (pollRef.current) clearInterval(pollRef.current)
      await new Promise<void>((resolve) => {
        pollRef.current = setInterval(async () => {
          const j = await integrationsService.getJob(jobId)
          // keep results of platforms that are not being retried
          setJob({ ...j, platforms: [...prevDone, ...j.platforms].sort((a, b) => a.platform.localeCompare(b.platform)) })
          if (j.status !== 'running') {
            clearInterval(pollRef.current!)
            pollRef.current = null
            resolve()
          }
        }, 120)
      })
      integrationsService.getHistory().then(setHistory)
    },
    [params, rows, job],
  )

  const send = useCallback(() => {
    setJob(null)
    return run(platforms, failPlatform)
  }, [run, platforms, failPlatform])

  const retry = useCallback(
    (only: Platform[]) => {
      // retry is the "fixed" scenario: no forced failure on the second attempt
      setFailPlatform(null)
      return run(only, null)
    },
    [run],
  )

  return {
    step,
    setStep,
    params,
    setParams,
    rows,
    setRows,
    updateRow,
    platforms,
    setPlatforms,
    failPlatform,
    setFailPlatform,
    groups,
    subjects,
    loadingStudents,
    stats,
    groupName,
    subjectName,
    savedAt,
    restored,
    clearDraft,
    reset,
    job,
    send,
    retry,
    history,
  }
}

export type GradeSyncState = ReturnType<typeof useGradeSync>
