'use client'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { Plus, Search, Edit2, Trash2, X, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react'

interface Employee { id: string; name: string; position: string; department: string }
interface AttendanceRecord {
  id: string; employeeId: string; employeeName: string; date: string
  checkIn: string | null; checkOut: string | null; status: string
  hoursWorked: number; lateMinutes: number; notes: string
}

const STATUS_LABELS: Record<string, string> = {
  present: 'حاضر', absent: 'غائب', late: 'متأخر', halfday: 'نصف يوم'
}
const STATUS_COLORS: Record<string, string> = {
  present: 'badge-green', absent: 'badge-red', late: 'badge-yellow', halfday: 'badge-blue'
}

export default function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<AttendanceRecord | null>(null)
  const [saving, setSaving] = useState(false)

  const today = new Date()
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())

  const [form, setForm] = useState({
    employeeId: '', date: today.toISOString().split('T')[0],
    checkIn: '09:00', checkOut: '17:00', status: 'present', notes: ''
  })

  useEffect(() => {
    api.get('/employees').then(r => setEmployees(r.data))
  }, [])

  useEffect(() => { fetchRecords() }, [month, year])

  async function fetchRecords() {
    setLoading(true)
    try {
      const { data } = await api.get(`/attendance?month=${month}&year=${year}`)
      setRecords(data)
    } finally { setLoading(false) }
  }

  function openAdd() {
    setEditing(null)
    setForm({ employeeId: '', date: today.toISOString().split('T')[0], checkIn: '09:00', checkOut: '17:00', status: 'present', notes: '' })
    setShowModal(true)
  }

  function openEdit(rec: AttendanceRecord) {
    setEditing(rec)
    setForm({ employeeId: rec.employeeId, date: rec.date, checkIn: rec.checkIn || '09:00', checkOut: rec.checkOut || '17:00', status: rec.status, notes: rec.notes })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.employeeId || !form.date) return toast.error('يرجى اختيار الموظف والتاريخ')
    setSaving(true)
    try {
      if (editing) {
        const { data } = await api.put(`/attendance/${editing.id}`, form)
        setRecords(records.map(r => r.id === editing.id ? data : r))
        toast.success('تم تحديث السجل')
      } else {
        const { data } = await api.post('/attendance', form)
        setRecords([...records.filter(r => !(r.employeeId === form.employeeId && r.date === form.date)), data])
        toast.success('تم تسجيل الحضور')
      }
      setShowModal(false)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'حدث خطأ')
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('حذف هذا السجل؟')) return
    try {
      await api.delete(`/attendance/${id}`)
      setRecords(records.filter(r => r.id !== id))
      toast.success('تم الحذف')
    } catch { toast.error('فشل الحذف') }
  }

  const filtered = records.filter(r =>
    r.employeeName?.includes(search) || r.date?.includes(search)
  )

  const summary = {
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late').length,
    halfday: records.filter(r => r.status === 'halfday').length,
  }

  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الحضور والانصراف</h1>
          <p className="text-slate-500 text-sm mt-1">{months[month-1]} {year}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" /> تسجيل حضور
        </button>
      </div>

      {/* Month filter */}
      <div className="card mb-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select className="input w-36" value={month} onChange={e => setMonth(Number(e.target.value))}>
            {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="input w-24" value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input pr-9" placeholder="بحث بالاسم أو التاريخ..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[
          { label: 'حاضر', val: summary.present, icon: CheckCircle, cls: 'text-green-700 bg-green-50' },
          { label: 'غائب', val: summary.absent, icon: XCircle, cls: 'text-red-700 bg-red-50' },
          { label: 'متأخر', val: summary.late, icon: Clock, cls: 'text-yellow-700 bg-yellow-50' },
          { label: 'نصف يوم', val: summary.halfday, icon: Calendar, cls: 'text-blue-700 bg-blue-50' },
        ].map(({ label, val, icon: Icon, cls }) => (
          <div key={label} className={`rounded-xl p-4 flex items-center gap-3 ${cls}`}>
            <Icon className="w-5 h-5" />
            <div>
              <p className="text-2xl font-bold">{val}</p>
              <p className="text-xs">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-lg font-medium">لا توجد سجلات</p>
            <p className="text-sm mt-1">اضغط على "تسجيل حضور" للبدء</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['الموظف', 'التاريخ', 'الحضور', 'الانصراف', 'ساعات العمل', 'تأخر (دقيقة)', 'الحالة', ''].map(h => (
                    <th key={h} className="text-right text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(rec => (
                  <tr key={rec.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <p className="font-medium text-sm text-slate-800">{rec.employeeName}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{rec.date}</td>
                    <td className="px-4 py-3 text-sm text-green-700 font-medium">{rec.checkIn || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{rec.checkOut || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{rec.hoursWorked} ساعة</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={rec.lateMinutes > 0 ? 'text-red-600 font-medium' : 'text-slate-400'}>
                        {rec.lateMinutes}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={STATUS_COLORS[rec.status] || 'badge-blue'}>
                        {STATUS_LABELS[rec.status] || rec.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(rec)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600 transition">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(rec.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">{editing ? 'تعديل سجل الحضور' : 'تسجيل حضور'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">الموظف *</label>
                <select className="input" value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })}>
                  <option value="">اختر الموظف</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
                </select>
              </div>
              <div>
                <label className="label">التاريخ *</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label className="label">الحالة</label>
                <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="present">حاضر</option>
                  <option value="absent">غائب</option>
                  <option value="late">متأخر</option>
                  <option value="halfday">نصف يوم</option>
                </select>
              </div>
              {form.status !== 'absent' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">وقت الحضور</label>
                    <input className="input" type="time" value={form.checkIn} onChange={e => setForm({ ...form, checkIn: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">وقت الانصراف</label>
                    <input className="input" type="time" value={form.checkOut} onChange={e => setForm({ ...form, checkOut: e.target.value })} />
                  </div>
                </div>
              )}
              <div>
                <label className="label">ملاحظات</label>
                <input className="input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="أي ملاحظات..." />
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button className="btn-primary flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'جارٍ الحفظ...' : 'حفظ'}
              </button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
