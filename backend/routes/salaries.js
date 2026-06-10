import { Router } from 'express'
import { db } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

// Helper: calculate salary for employee in a month
function calculateSalary(employee, month, year) {
  const attendance = db.data.attendance.filter(r => {
    const d = new Date(r.date)
    return r.employeeId === employee.id &&
      d.getMonth() + 1 === Number(month) &&
      d.getFullYear() === Number(year)
  })

  const baseSalary = employee.baseSalary
  const workingDaysInMonth = 26 // standard

  // Count absences and late
  const absentDays = attendance.filter(r => r.status === 'absent').length
  const halfdayDays = attendance.filter(r => r.status === 'halfday').length
  const totalLateMinutes = attendance.reduce((s, r) => s + (r.lateMinutes || 0), 0)

  // Daily rate
  const dailyRate = baseSalary / workingDaysInMonth
  const hourlyRate = dailyRate / 8

  // Deductions
  const absenceDeduction = absentDays * dailyRate
  const halfdayDeduction = halfdayDays * (dailyRate / 2)
  const lateDeduction = (totalLateMinutes / 60) * hourlyRate

  // Extra deductions from deductions table
  const extraDeductions = db.data.deductions
    .filter(d => d.employeeId === employee.id && d.month === Number(month) && d.year === Number(year))
    .reduce((s, d) => s + d.amount, 0)

  // Allowances
  const allowances = 0 // can be extended

  const totalDeductions = absenceDeduction + halfdayDeduction + lateDeduction + extraDeductions
  const netSalary = Math.max(0, baseSalary + allowances - totalDeductions)

  return {
    baseSalary,
    allowances,
    absentDays,
    halfdayDays,
    totalLateMinutes,
    absenceDeduction: Math.round(absenceDeduction * 100) / 100,
    halfdayDeduction: Math.round(halfdayDeduction * 100) / 100,
    lateDeduction: Math.round(lateDeduction * 100) / 100,
    extraDeductions: Math.round(extraDeductions * 100) / 100,
    totalDeductions: Math.round(totalDeductions * 100) / 100,
    netSalary: Math.round(netSalary * 100) / 100
  }
}

// GET all payroll for a month
router.get('/', (req, res) => {
  const { month, year } = req.query
  if (!month || !year) return res.status(400).json({ error: 'الشهر والسنة مطلوبان' })

  const employees = db.data.employees.filter(e => e.status === 'active')
  const payroll = employees.map(emp => ({
    employee: emp,
    ...calculateSalary(emp, month, year),
    month: Number(month),
    year: Number(year)
  }))

  res.json(payroll)
})

// GET single employee payslip
router.get('/:employeeId', (req, res) => {
  const { month, year } = req.query
  const emp = db.data.employees.find(e => e.id === req.params.employeeId)
  if (!emp) return res.status(404).json({ error: 'الموظف غير موجود' })

  const result = calculateSalary(emp, month || new Date().getMonth() + 1, year || new Date().getFullYear())
  res.json({ employee: emp, ...result, month: Number(month), year: Number(year) })
})

// POST add custom deduction
router.post('/deductions', async (req, res) => {
  const { employeeId, amount, reason, month, year } = req.body
  if (!employeeId || !amount || !month || !year) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' })
  }

  const deduction = {
    id: crypto.randomUUID(),
    employeeId,
    amount: Number(amount),
    reason: reason || 'خصم إضافي',
    month: Number(month),
    year: Number(year),
    createdAt: new Date().toISOString()
  }
  db.data.deductions.push(deduction)
  await db.write()
  res.status(201).json(deduction)
})

// GET deductions for employee
router.get('/deductions/:employeeId', (req, res) => {
  const { month, year } = req.query
  let deductions = db.data.deductions.filter(d => d.employeeId === req.params.employeeId)
  if (month && year) {
    deductions = deductions.filter(d => d.month === Number(month) && d.year === Number(year))
  }
  res.json(deductions)
})

// DELETE deduction
router.delete('/deductions/:id', async (req, res) => {
  const idx = db.data.deductions.findIndex(d => d.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'الخصم غير موجود' })
  db.data.deductions.splice(idx, 1)
  await db.write()
  res.json({ message: 'تم حذف الخصم' })
})

export default router
