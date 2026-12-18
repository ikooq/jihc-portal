import type { AdminOverview, AdminUserRow, Group, Role, Subject } from '@/types'
import { api } from './api/client'
import { USE_MOCKS } from './config'
import { groups, studentsByGroup, subjects } from '@/mocks/data'
import { addDays, sleep, startOfWeek, toISODate } from '@/utils'

export interface AdminService {
  getOverview(): Promise<AdminOverview>
  getUsers(q: { role?: Role | 'all'; search?: string }): Promise<AdminUserRow[]>
  getActivity(): Promise<{ date: string; students: number; teachers: number }[]>
  getPerformanceByGroup(): Promise<{ group: string; average: number; attendance: number }[]>
  getGroups(): Promise<Group[]>
  getSubjects(): Promise<Subject[]>
}

const httpAdmin: AdminService = {
  getOverview: () => api.get('/admin/overview'),
  getUsers: (q) => api.get('/admin/users', { role: q.role, search: q.search }),
  getActivity: () => api.get('/admin/analytics/activity'),
  getPerformanceByGroup: () => api.get('/admin/analytics/groups'),
  getGroups: () => api.get('/groups'),
  getSubjects: () => api.get('/subjects'),
}

const teachers: AdminUserRow[] = [
  'Жумабеков Ерлан', 'Касымова Айгуль', 'Омаров Нурлан', 'Ли Елена', 'Нурланова Гульнара', 'Беков Руслан', 'Сатыбалдиев Канат', 'Ахметов Бауыржан',
].map((n, i) => ({
  id: `t-${i}`,
  fullName: n,
  email: `teacher${i + 1}@demo.jihc.kz`,
  role: 'teacher',
  status: i === 7 ? 'invited' : 'active',
  lastSeen: new Date(Date.now() - i * 5400000).toISOString(),
}))

const allStudents: AdminUserRow[] = Object.values(studentsByGroup)
  .flat()
  .map((s, i) => ({
    id: s.id,
    fullName: s.fullName,
    email: s.email,
    role: 'student',
    group: groups.find((g) => g.id === s.groupId)?.name,
    status: i % 29 === 5 ? 'blocked' : i % 17 === 3 ? 'invited' : 'active',
    lastSeen: new Date(Date.now() - ((i * 7919) % 200) * 3600000).toISOString(),
  }))

const mockAdmin: AdminService = {
  async getOverview() {
    await sleep(350)
    return {
      students: allStudents.length,
      teachers: teachers.length,
      groups: groups.length,
      subjects: subjects.length,
      activeToday: Math.round(allStudents.length * 0.72),
      syncsThisWeek: 14,
    }
  },
  async getUsers({ role = 'all', search }) {
    await sleep(350)
    const s = search?.trim().toLowerCase()
    return [...teachers, ...allStudents]
      .filter((u) => role === 'all' || u.role === role)
      .filter((u) => !s || u.fullName.toLowerCase().includes(s) || u.email.includes(s))
  },
  async getActivity() {
    await sleep(300)
    const monday = startOfWeek(new Date())
    return [71, 78, 74, 80, 69, 32].map((students, i) => ({ date: toISODate(addDays(monday, i)), students, teachers: [8, 8, 7, 8, 8, 3][i] }))
  },
  async getPerformanceByGroup() {
    await sleep(300)
    return groups.map((g) => {
      const list = studentsByGroup[g.id]
      const avg = list.reduce((a, s) => a + (s.average ?? 0), 0) / list.length
      const att = list.reduce((a, s) => a + (s.attendanceRate ?? 0), 0) / list.length
      return { group: g.name, average: Math.round(avg), attendance: Math.round(att) }
    })
  },
  async getGroups() {
    await sleep(300)
    return groups
  },
  async getSubjects() {
    await sleep(250)
    return subjects
  },
}

export const adminService: AdminService = USE_MOCKS ? mockAdmin : httpAdmin
