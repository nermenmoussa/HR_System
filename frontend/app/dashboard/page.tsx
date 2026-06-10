'use client'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Users, CheckCircle, XCircle, DollarSign, TrendingUp, Clock } from 'lucide-react'
import Link from 'next/link'

interface Employee { id: string; name: string; position: string; department: string; status: string; baseSalary: number; hireDate: string }

export default function DashboardPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [attendanceToday, setAttendanceToday] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const month = today.getMonth() + 1
  const year = today.getFullYear()

  useEffect(() => {
    Promise.all([
      api.get('/employees'),
      api.get(`/attendance?month=${month}&year=${year}`)
    ]).then(([empRes, attRes]) => {
      setEmployees(empRes.data)
      setAttendanceToday(attRes.data)
    }).finally(() => setLoading(false))
  }, [])

  const active = employees.filter(e => e.status === 'active').length
  const presentToday = attendanceToday.filter(a => a.status === 'present' || a.status === 'late').length
  const absentToday = attendanceToday.filter(a => a.status === 'absent').length
  const totalPayroll = employees.filter(e => e.status === 'active').reduce((s, e) => s + e.baseSalary, 0)

  const stats = [
    { label: 'إجمالي الموظفين', value: active, icon: Users, color: 'blue', href: '/dashboard/employees' },
    { label: 'حاضرون هذا الشهر', value: presentToday, icon: CheckCircle, color: 'green', href: '/dashboard/attendance' },
    { label: 'غياب هذا الشهر', value: absentToday, icon: XCircle, color: 'red', href: '/dashboard/attendance' },
    { label: 'إجمالي الرواتب الأساسية', value: totalPayroll.toLocaleString('ar-EG') + ' ج.م', icon: DollarSign, color: 'amber', href: '/dashboard/salaries' },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    amber: 'bg-amber-100 text-amber-700',
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">لوحة التحكم</h1>
        <p className="text-slate-500 text-sm mt-1">
          {today.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="card hover:shadow-md transition cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent employees */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            آخر الموظفين المضافين
          </h2>
          <Link href="/dashboard/employees" className="text-blue-600 text-sm hover:underline">عرض الكل</Link>
        </div>
        {employees.length === 0 ? (
          <p className="text-center text-slate-400 py-8">لا يوجد موظفون بعد</p>
        ) : (
          <div className="space-y-3">
            {employees.slice(-5).reverse().map(emp => (
              <div key={emp.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                    {emp.name[0]}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-slate-800">{emp.name}</p>
                    <p className="text-xs text-slate-500">{emp.position} — {emp.department}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-700">{emp.baseSalary.toLocaleString('ar-EG')} ج.م</p>
                  <span className={emp.status === 'active' ? 'badge-green' : 'badge-red'}>
                    {emp.status === 'active' ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
