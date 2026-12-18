import type { AnnouncementCategory, AttendanceStatus, LessonType, Locale, WorkType } from '@/types'

export const lessonTypeLabel: Record<Locale, Record<LessonType, string>> = {
  ru: { lecture: 'Лекция', practice: 'Практика', lab: 'Лабораторная', exam: 'Экзамен' },
  kz: { lecture: 'Дәріс', practice: 'Практика', lab: 'Зертханалық', exam: 'Емтихан' },
  en: { lecture: 'Lecture', practice: 'Practice', lab: 'Lab', exam: 'Exam' },
}

export const workTypeLabel: Record<Locale, Record<WorkType, string>> = {
  ru: { current: 'Текущая', quiz: 'Тест', lab: 'Лабораторная', project: 'Проект', midterm: 'Рубежный контроль', exam: 'Экзамен', homework: 'Домашнее задание' },
  kz: { current: 'Ағымдағы', quiz: 'Тест', lab: 'Зертханалық', project: 'Жоба', midterm: 'Аралық бақылау', exam: 'Емтихан', homework: 'Үй тапсырмасы' },
  en: { current: 'Classwork', quiz: 'Quiz', lab: 'Lab', project: 'Project', midterm: 'Midterm', exam: 'Exam', homework: 'Homework' },
}

export const attendanceLabel: Record<Locale, Record<AttendanceStatus, string>> = {
  ru: { present: 'Присутствовал', absent: 'Пропуск', late: 'Опоздание', excused: 'Уважительная' },
  kz: { present: 'Қатысты', absent: 'Жіберілді', late: 'Кешікті', excused: 'Себепті' },
  en: { present: 'Present', absent: 'Absent', late: 'Late', excused: 'Excused' },
}

export const categoryLabel: Record<Locale, Record<AnnouncementCategory | 'all', string>> = {
  ru: { all: 'Все', important: 'Важное', news: 'Новости', group: 'Моя группа', academic: 'Учёба', event: 'События' },
  kz: { all: 'Барлығы', important: 'Маңызды', news: 'Жаңалықтар', group: 'Менің тобым', academic: 'Оқу', event: 'Іс-шаралар' },
  en: { all: 'All', important: 'Important', news: 'News', group: 'My group', academic: 'Academic', event: 'Events' },
}

export const weekdayShort: Record<Locale, string[]> = {
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  kz: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн', 'Жс'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
}
