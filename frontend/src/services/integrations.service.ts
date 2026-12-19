/**
 * Grade Sync — DEMO integration layer for EduPage and SmartNation.
 *
 * IMPORTANT: official APIs are NOT connected. The mock implementation never
 * sends data anywhere and never asks for third-party credentials.
 * The HTTP implementation expects the backend to own the real connectors.
 */
import { withDemoLanguage } from '@/mocks/demoI18n'
import type {
  GradeSyncRecord,
  GradeSyncRequest,
  IntegrationStatus,
  Platform,
  PlatformSyncResult,
  PlatformSyncState,
} from '@/types'
import { api } from './api/client'
import { STORAGE_KEYS, USE_MOCKS, currentLocale } from './config'
import { groups, subjects } from '@/mocks/data'
import { sleep } from '@/utils'

export interface SyncProgress {
  platform: Platform
  state: PlatformSyncState
  progress: number // 0..100
  result?: PlatformSyncResult
}

export interface SyncJob {
  id: string
  status: 'running' | 'completed' | 'partial' | 'failed'
  platforms: SyncProgress[]
}

export interface DemoOptions {
  /** Demo only: force this platform to fail, to show the retry flow */
  failPlatform?: Platform | null
}

export interface IntegrationsService {
  getStatus(): Promise<IntegrationStatus[]>
  startSync(req: GradeSyncRequest, demo?: DemoOptions): Promise<{ jobId: string }>
  getJob(jobId: string): Promise<SyncJob>
  getHistory(): Promise<GradeSyncRecord[]>
}

/* ---------------- HTTP ---------------- */

const httpIntegrations: IntegrationsService = {
  getStatus: () => api.get('/integrations/status'),
  startSync: (req) => api.post('/integrations/grade-sync', req),
  getJob: (jobId) => api.get(`/integrations/grade-sync/${jobId}`),
  getHistory: () => api.get('/integrations/grade-sync/history'),
}

/* ---------------- Mock ---------------- */

const label: Record<Platform, string> = { edupage: 'EduPage', smartnation: 'SmartNation' }
const jobs = new Map<string, SyncJob>()

function loadHistory(): GradeSyncRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.gradeSyncHistory) ?? '[]')
  } catch {
    return []
  }
}
function saveHistory(list: GradeSyncRecord[]) {
  localStorage.setItem(STORAGE_KEYS.gradeSyncHistory, JSON.stringify(list.slice(0, 30)))
}

async function runMockJob(job: SyncJob, req: GradeSyncRequest, demo?: DemoOptions) {
  const count = req.rows.filter((r) => r.score !== null).length
  // platforms run in parallel with different speeds
  await Promise.all(
    job.platforms.map(async (p, idx) => {
      p.state = 'queued'
      await sleep(350 + idx * 250)
      p.state = 'sending'
      const steps = 12 + idx * 4
      const willFail = demo?.failPlatform === p.platform
      for (let i = 1; i <= steps; i++) {
        await sleep(110)
        p.progress = Math.round((i / steps) * (willFail ? 64 : 100))
        if (willFail && i === Math.round(steps * 0.64)) break
      }
      p.state = willFail ? 'error' : 'success'
      p.result = {
        platform: p.platform,
        state: willFail ? 'error' : 'success',
        sent: willFail ? 0 : count,
        failed: willFail ? count : 0,
        message: mockMessage(label[p.platform], willFail, count),
        finishedAt: new Date().toISOString(),
      }
    }),
  )
  const failed = job.platforms.filter((p) => p.state === 'error').length
  job.status = failed === 0 ? 'completed' : failed === job.platforms.length ? 'failed' : 'partial'

  const record: GradeSyncRecord = {
    id: job.id,
    createdAt: new Date().toISOString(),
    groupName: groups.find((g) => g.id === req.params.groupId)?.name ?? req.params.groupId,
    subjectName: subjects.find((s) => s.id === req.params.subjectId)?.name ?? req.params.subjectId,
    workType: req.params.workType,
    date: req.params.date,
    studentsCount: count,
    results: job.platforms.map((p) => p.result!),
    demo: true,
  }
  saveHistory([record, ...loadHistory()])
}

const mockIntegrations: IntegrationsService = {
  async getStatus() {
    await sleep(200)
    const last = loadHistory()[0]?.createdAt
    return [
      { platform: 'edupage', connected: true, mode: 'demo', lastSyncAt: last },
      { platform: 'smartnation', connected: true, mode: 'demo', lastSyncAt: last },
    ]
  },
  async startSync(req, demo) {
    await sleep(300)
    const id = `sync-${Date.now()}`
    const job: SyncJob = {
      id,
      status: 'running',
      platforms: req.platforms.map((platform) => ({ platform, state: 'queued', progress: 0 })),
    }
    jobs.set(id, job)
    void runMockJob(job, req, demo)
    return { jobId: id }
  },
  async getJob(jobId) {
    const job = jobs.get(jobId)
    if (!job) throw new Error('Job not found')
    // return a snapshot so React sees new references
    return { ...job, platforms: job.platforms.map((p) => ({ ...p })) }
  },
  async getHistory() {
    await sleep(250)
    return loadHistory()
  },
}

export const integrationsService: IntegrationsService = USE_MOCKS ? withDemoLanguage(mockIntegrations) : httpIntegrations

export const platformLabel = label

/** Demo result text in the interface language (a real backend would use Accept-Language). */
function mockMessage(platform: string, failed: boolean, count: number): string {
  const l = currentLocale()
  if (failed)
    return {
      ru: `${platform}: превышено время ожидания ответа (демо-сценарий)`,
      kz: `${platform}: жауап күту уақыты асып кетті (демо-сценарий)`,
      en: `${platform}: response timed out (demo scenario)`,
    }[l]
  return {
    ru: `${platform}: принято оценок — ${count} (демо)`,
    kz: `${platform}: қабылданған бағалар — ${count} (демо)`,
    en: `${platform}: ${count} grades accepted (demo)`,
  }[l]
}
