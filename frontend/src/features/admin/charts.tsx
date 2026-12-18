import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const axis = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: '#7B8494' } }
const tip = { borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }

export function ActivityChart({ data }: { data: { day: string; students: number; teachers: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -18 }} barGap={4}>
        <CartesianGrid stroke="#EDF1F7" vertical={false} />
        <XAxis dataKey="day" {...axis} />
        <YAxis {...axis} />
        <Tooltip contentStyle={tip} cursor={{ fill: '#EFF6FF' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12.5, paddingTop: 8 }} />
        <Bar dataKey="students" name="Студенты" fill="#3478FF" radius={[6, 6, 0, 0]} maxBarSize={28} animationDuration={900} />
        <Bar dataKey="teachers" name="Преподаватели" fill="#C5DCFF" radius={[6, 6, 0, 0]} maxBarSize={28} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function GroupPerformanceChart({ data }: { data: { group: string; average: number; attendance: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -18 }} barGap={4}>
        <CartesianGrid stroke="#EDF1F7" vertical={false} />
        <XAxis dataKey="group" {...axis} />
        <YAxis domain={[0, 100]} {...axis} />
        <Tooltip contentStyle={tip} cursor={{ fill: '#EFF6FF' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12.5, paddingTop: 8 }} />
        <Bar dataKey="average" name="Средний балл" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={30} animationDuration={900} />
        <Bar dataKey="attendance" name="Посещаемость, %" fill="#93BBFF" radius={[6, 6, 0, 0]} maxBarSize={30} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  )
}
