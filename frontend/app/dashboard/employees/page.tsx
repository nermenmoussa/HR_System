'use client'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { Plus, Search, Edit2, Trash2, X, UserCheck, UserX } from 'lucide-react'

interface Employee {
  id: string; name: string; position: string; department: string
  phone: string; email: string; baseSalary: number; hireDate: string; status: string
}

const EMPTY: Omit<Employee, 'id' | 'status'> = {
  name: '', position: '', department: '', phone: '', email: '', baseSalary: 0, hireDate: ''
}

const departments = ['الإدارة', 'المحاسبة', 'المبيعات', 'التقنية', 'الموارد البشرية', 'خدمة العملاء', 'المستودعات', 'أخرى']

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchEmployees() }, [])

  async function fetchEmployees() {
    try {
      const { data } = await api.get('/employees')
      setEmployees(data)
    } finally { setLoading(false) }
  }

  function openAdd() {
    setEditing(null)
    setForm({ ...EMPTY, hireDate: new Date().toISOString().split('T')[0] })
    setShowModal(true)
  }

  function openEdit(emp: Employee) {
    setEditing(emp)
    setForm({ name: emp.name, position: emp.position, department: emp.department, phone: emp.phone, email: emp.email, baseSalary: emp.baseSalary, hireDate: emp.hireDate })
    setShowModal(true)
  }

  async function handleSave() {
    if (!form.name || !form.position || !form.department || !form.baseSalary) {
      return toast.error('يرجى ملء جميع الحقول المطلوبة')
    }
    setSaving(true)
    try {
      if (editing) {
        const { data } = await api.put(`/employees/${editing.id}`, form)
        setEmployees(employees.map(e => e.id === editing.id ? data : e))
        toast.success('تم تحديث بيانات الموظف')
      } else {
        const { data } = await api.post('/employees', form)
        setEmployees([...employees, data])
        toast.success('تم إضافة الموظف بنجاح')
      }
      setShowModal(false)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'حدث خطأ')
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('هل أنت متأكد من حذف هذا الموظف؟')) return
    try {
      await api.delete(`/employees/${id}`)
      setEmployees(employees.filter(e => e.id !== id))
      toast.success('تم حذف الموظف')
    } catch { toast.error('فشل الحذف') }
  }

  async function toggleStatus(emp: Employee) {
    try {
      const { data } = await api.put(`/employees/${emp.id}`, { status: emp.status === 'active' ? 'inactive' : 'active' })
      setEmployees(employees.map(e => e.id === emp.id ? data : e))
      toast.success('تم تحديث الحالة')
    } catch { toast.error('فشل التحديث') }
  }

  const filtered = employees.filter(e =>
    e.name.includes(search) || e.position.includes(search) || e.department.includes(search)
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الموظفون</h1>
          <p className="text-slate-500 text-sm mt-1">{employees.length} موظف مسجل</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" /> إضافة موظف
        </button>
      </div>

      {/* Search */}
      <div className="card mb-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pr-9"
            placeholder="بحث باسم الموظف أو الوظيفة أو القسم..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="text-lg font-medium">لا يوجد موظفون</p>
            <p className="text-sm mt-1">اضغط على "إضافة موظف" للبدء</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['الموظف', 'الوظيفة', 'القسم', 'الراتب الأساسي', 'تاريخ التعيين', 'الحالة', ''].map(h => (
                    <th key={h} className="text-right text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs">
                          {emp.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-slate-800">{emp.name}</p>
                          {emp.email && <p className="text-xs text-slate-400">{emp.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{emp.position}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{emp.department}</td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">{emp.baseSalary.toLocaleString('ar-EG')} ج.م</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{emp.hireDate}</td>
                    <td className="px-4 py-3">
                      <span className={emp.status === 'active' ? 'badge-green' : 'badge-red'}>
                        {emp.status === 'active' ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(emp)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600 transition">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => toggleStatus(emp)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition" title="تغيير الحالة">
                          {emp.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleDelete(emp.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition">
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
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">{editing ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">الاسم الكامل *</label>
                  <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="اسم الموظف" />
                </div>
                <div>
                  <label className="label">الوظيفة *</label>
                  <input className="input" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} placeholder="محاسب، مهندس..." />
                </div>
                <div>
                  <label className="label">القسم *</label>
                  <select className="input" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    <option value="">اختر القسم</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">الراتب الأساسي (ج.م) *</label>
                  <input className="input" type="number" value={form.baseSalary} onChange={e => setForm({ ...form, baseSalary: Number(e.target.value) })} placeholder="5000" />
                </div>
                <div>
                  <label className="label">تاريخ التعيين</label>
                  <input className="input" type="date" value={form.hireDate} onChange={e => setForm({ ...form, hireDate: e.target.value })} />
                </div>
                <div>
                  <label className="label">رقم الهاتف</label>
                  <input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="01xxxxxxxxx" />
                </div>
                <div>
                  <label className="label">البريد الإلكتروني</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button className="btn-primary flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'جارٍ الحفظ...' : (editing ? 'حفظ التعديلات' : 'إضافة الموظف')}
              </button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
