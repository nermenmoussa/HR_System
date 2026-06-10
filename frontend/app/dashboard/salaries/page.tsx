'use client'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { DollarSign, Plus, Trash2, X, ChevronDown, ChevronUp, Printer } from 'lucide-react'

interface PayrollEntry {
  employee: { id: string; name: string; position: string; department: string; baseSalary: number }
  baseSalary: number; allowances: number
  absentDays: number; halfdayDays: number; totalLateMinutes: number
  absenceDeduction: number; halfdayDeduction: number; lateDeduction: number; extraDeductions: number
  totalDeductions: number; netSalary: number; month: number; year: number
}

const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

export default function SalariesPage() {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())
  const [payroll, setPayroll] = useState<PayrollEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showDeductModal, setShowDeductModal] = useState(false)
  const [selectedEmpId, setSelectedEmpId] = useState('')
  const [deductForm, setDeductForm] = useState({ amount: '', reason: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchPayroll() }, [month, year])

  async function fetchPayroll() {
    setLoading(true)
    try {
      const { data } = await api.get(`/salaries?month=${month}&year=${year}`)
      setPayroll(data)
    } finally { setLoading(false) }
  }

  async function addDeduction() {
    if (!selectedEmpId || !deductForm.amount) return toast.error('يرجى ملء جميع الحقول')
    setSaving(true)
    try {
      await api.post('/salaries/deductions', {
        employeeId: selectedEmpId,
        amount: Number(deductForm.amount),
        reason: deductForm.reason,
        month, year
      })
      toast.success('تم إضافة الخصم')
      setShowDeductModal(false)
      setDeductForm({ amount: '', reason: '' })
      await fetchPayroll()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'حدث خطأ')
    } finally { setSaving(false) }
  }

  function openDeductModal(empId: string) {
    setSelectedEmpId(empId)
    setDeductForm({ amount: '', reason: '' })
    setShowDeductModal(true)
  }

  function printPayslip(entry: PayrollEntry) {
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`
      <html dir="rtl"><head><title>كشف راتب</title>
      <style>
        body { font-family: 'Cairo', sans-serif; padding: 40px; direction: rtl; }
        h2 { color: #1e40af; } table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px; border: 1px solid #e2e8f0; text-align: right; }
        th { background: #f8fafc; font-weight: 600; }
        .total { font-weight: bold; font-size: 18px; color: #1e40af; }
        .deduct { color: #dc2626; }
        @media print { button { display: none; } }
      </style></head><body>
      <h2>كشف الراتب</h2>
      <p><strong>الموظف:</strong> ${entry.employee.name}</p>
      <p><strong>الوظيفة:</strong> ${entry.employee.position} — ${entry.employee.department}</p>
      <p><strong>الشهر:</strong> ${months[entry.month - 1]} ${entry.year}</p>
      <table>
        <tr><th>البند</th><th>القيمة</th></tr>
        <tr><td>الراتب الأساسي</td><td>${entry.baseSalary.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr><td>البدلات</td><td>${entry.allowances.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr class="deduct"><td>خصم الغياب (${entry.absentDays} يوم)</td><td>- ${entry.absenceDeduction.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr class="deduct"><td>خصم نصف اليوم (${entry.halfdayDays} يوم)</td><td>- ${entry.halfdayDeduction.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr class="deduct"><td>خصم التأخير (${entry.totalLateMinutes} دقيقة)</td><td>- ${entry.lateDeduction.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr class="deduct"><td>خصومات إضافية</td><td>- ${entry.extraDeductions.toLocaleString('ar-EG')} ج.م</td></tr>
        <tr><td><strong>إجمالي الخصومات</strong></td><td class="deduct"><strong>- ${entry.totalDeductions.toLocaleString('ar-EG')} ج.م</strong></td></tr>
        <tr><td class="total">صافي الراتب</td><td class="total">${entry.netSalary.toLocaleString('ar-EG')} ج.م</td></tr>
      </table>
      <br/><button onclick="window.print()">طباعة</button>
      </body></html>
    `)
    w.document.close()
  }

  const totalNet = payroll.reduce((s, e) => s + e.netSalary, 0)
  const totalDeductions = payroll.reduce((s, e) => s + e.totalDeductions, 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الرواتب والخصومات</h1>
          <p className="text-slate-500 text-sm mt-1">{months[month - 1]} {year}</p>
        </div>
      </div>

      {/* Month filter */}
      <div className="card mb-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <select className="input w-36" value={month} onChange={e => setMonth(Number(e.target.value))}>
            {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="input w-24" value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="flex gap-3 mr-auto">
          <div className="text-sm text-slate-600">
            إجمالي الخصومات: <span className="text-red-600 font-bold">{totalDeductions.toLocaleString('ar-EG')} ج.م</span>
          </div>
          <div className="text-sm text-slate-600">
            إجمالي الصافي: <span className="text-green-700 font-bold">{totalNet.toLocaleString('ar-EG')} ج.م</span>
          </div>
        </div>
      </div>

      {/* Payroll list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
        </div>
      ) : payroll.length === 0 ? (
        <div className="card text-center py-16 text-slate-400">
          <p>لا يوجد موظفون نشطون</p>
        </div>
      ) : (
        <div className="space-y-3">
          {payroll.map((entry) => {
            const isOpen = expanded === entry.employee.id
            return (
              <div key={entry.employee.id} className="card p-0 overflow-hidden">
                {/* Header row */}
                <div
                  className="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-slate-50/50 transition"
                  onClick={() => setExpanded(isOpen ? null : entry.employee.id)}
                >
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                    {entry.employee.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800">{entry.employee.name}</p>
                    <p className="text-xs text-slate-500">{entry.employee.position} — {entry.employee.department}</p>
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs text-slate-500">الراتب الأساسي</p>
                    <p className="text-sm font-medium">{entry.baseSalary.toLocaleString('ar-EG')} ج.م</p>
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs text-slate-500">الخصومات</p>
                    <p className="text-sm font-medium text-red-600">- {entry.totalDeductions.toLocaleString('ar-EG')} ج.م</p>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500">الصافي</p>
                    <p className="text-lg font-bold text-green-700">{entry.netSalary.toLocaleString('ar-EG')} ج.م</p>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />}
                </div>

                {/* Expanded details */}
                {isOpen && (
                  <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/50">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="bg-white rounded-xl p-3 border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">أيام الغياب</p>
                        <p className="font-bold text-red-600">{entry.absentDays} يوم</p>
                        <p className="text-xs text-slate-400">خصم: {entry.absenceDeduction.toLocaleString('ar-EG')} ج.م</p>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">نصف يوم</p>
                        <p className="font-bold text-orange-600">{entry.halfdayDays} يوم</p>
                        <p className="text-xs text-slate-400">خصم: {entry.halfdayDeduction.toLocaleString('ar-EG')} ج.م</p>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">دقائق التأخير</p>
                        <p className="font-bold text-yellow-600">{entry.totalLateMinutes} دقيقة</p>
                        <p className="text-xs text-slate-400">خصم: {entry.lateDeduction.toLocaleString('ar-EG')} ج.م</p>
                      </div>
                      <div className="bg-white rounded-xl p-3 border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">خصومات إضافية</p>
                        <p className="font-bold text-red-700">{entry.extraDeductions.toLocaleString('ar-EG')} ج.م</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="btn-secondary flex items-center gap-2 text-xs"
                        onClick={() => openDeductModal(entry.employee.id)}
                      >
                        <Plus className="w-3 h-3" /> إضافة خصم
                      </button>
                      <button
                        className="btn-secondary flex items-center gap-2 text-xs"
                        onClick={() => printPayslip(entry)}
                      >
                        <Printer className="w-3 h-3" /> طباعة كشف الراتب
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Deduction Modal */}
      {showDeductModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">إضافة خصم إضافي</h2>
              <button onClick={() => setShowDeductModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">مبلغ الخصم (ج.م) *</label>
                <input className="input" type="number" value={deductForm.amount} onChange={e => setDeductForm({ ...deductForm, amount: e.target.value })} placeholder="مثال: 200" />
              </div>
              <div>
                <label className="label">سبب الخصم</label>
                <input className="input" value={deductForm.reason} onChange={e => setDeductForm({ ...deductForm, reason: e.target.value })} placeholder="جزاء، خصم تأمين..." />
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button className="btn-primary flex-1" onClick={addDeduction} disabled={saving}>
                {saving ? 'جارٍ الحفظ...' : 'إضافة الخصم'}
              </button>
              <button className="btn-secondary" onClick={() => setShowDeductModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
