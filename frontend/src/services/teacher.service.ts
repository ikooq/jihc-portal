import type { Group, Student, Subject } from '@/types'
import { api } from './api/client'
import { USE_MOCKS } from './config'
import { groups, studentsByGroup, subjects } from '@/mocks/data'
import { sleep } from '@/utils'

export interface TeacherService {
  getMyGroups(): Promise<Group[]>
  getMySubjects(): Promise<Subject[]>
  getGroupStudents(groupId: string): Promise<Student[]>
}

const httpTeacher: TeacherService = {
  getMyGroups: () => api.get('/teacher/groups'),
  getMySubjects: () => api.get('/teacher/subjects'),
  getGroupStudents: (groupId) => api.get(`/groups/${groupId}/students`),
}

const mockTeacher: TeacherService = {
  async getMyGroups() {
    await sleep(300)
    return groups
  },
  async getMySubjects() {
    await sleep(250)
    return subjects
  },
  async getGroupStudents(groupId) {
    await sleep(350)
    return studentsByGroup[groupId] ?? []
  },
}

export const teacherService: TeacherService = USE_MOCKS ? mockTeacher : httpTeacher
