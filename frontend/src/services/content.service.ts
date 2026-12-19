/**
 * Announcements, events and notifications.
 */
import { localizeDemo, withDemoLanguage } from '@/mocks/demoI18n'
import type { Announcement, AnnouncementCategory, AppNotification, CollegeEvent } from '@/types'
import { api } from './api/client'
import { USE_MOCKS } from './config'
import { announcements, events, notifications } from '@/mocks/data'
import { sleep } from '@/utils'
import { mockBookingNotices } from './spaces.service'
import { sessionUser as me } from '@/mocks/mockSession'

export interface AnnouncementQuery {
  category?: AnnouncementCategory | 'all'
  search?: string
}

export interface ContentService {
  getAnnouncements(q?: AnnouncementQuery): Promise<Announcement[]>
  getAnnouncement(id: string): Promise<Announcement>
  createAnnouncement(input: Pick<Announcement, 'title' | 'body' | 'category' | 'audience' | 'pinned'>): Promise<Announcement>
  getEvents(): Promise<CollegeEvent[]>
  getNotifications(): Promise<AppNotification[]>
  markNotificationsRead(): Promise<void>
}

const httpContent: ContentService = {
  getAnnouncements: (q) => api.get('/announcements', { category: q?.category, search: q?.search }),
  getAnnouncement: (id) => api.get(`/announcements/${id}`),
  createAnnouncement: (input) => api.post('/announcements', input),
  getEvents: () => api.get('/events'),
  getNotifications: () => api.get('/me/notifications'),
  markNotificationsRead: () => api.post('/me/notifications/read-all'),
}

const store = [...announcements]
const readNotices = new Set<string>()

const mockContent: ContentService = {
  async getAnnouncements(q) {
    await sleep(380)
    const s = q?.search?.trim().toLowerCase()
    // search what the user reads: the demo text in the current language
    return localizeDemo(store)
      .filter((a) => !q?.category || q.category === 'all' || a.category === q.category)
      .filter((a) => !s || a.title.toLowerCase().includes(s) || a.excerpt.toLowerCase().includes(s))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt))
  },
  async getAnnouncement(id) {
    await sleep(200)
    const a = store.find((x) => x.id === id)
    if (!a) throw new Error('Not found')
    return a
  },
  async createAnnouncement(input) {
    await sleep(500)
    const a: Announcement = {
      ...input,
      id: `a-${Date.now()}`,
      excerpt: input.body.slice(0, 160),
      author: { name: 'Вы', position: 'Демо' },
      publishedAt: new Date().toISOString(),
    }
    store.unshift(a)
    return a
  },
  async getEvents() {
    await sleep(300)
    return events
  },
  async getNotifications() {
    await sleep(200)
    // the demo grade and attendance notices belong to the student; staff get joint-event notices
    const own = me()?.role === 'student' ? notifications : []
    const notices = mockBookingNotices().map((n) => ({ ...n, read: readNotices.has(n.id) }))
    return [...notices, ...own].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async markNotificationsRead() {
    notifications.forEach((n) => (n.read = true))
    mockBookingNotices().forEach((n) => readNotices.add(n.id))
  },
}

export const contentService: ContentService = USE_MOCKS ? withDemoLanguage(mockContent) : httpContent
