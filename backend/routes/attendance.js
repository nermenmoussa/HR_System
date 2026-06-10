import { Router } from 'express'
import { db } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

// GET attendance - filter by employeeId and/or month
router.get('/', (req, res) => {
  let records = db.data.attendance
  const { employeeId, month, year } = req.query

  if (employeeId) records = records.filter(r => r.employeeId === employeeId)
  if (month && year) {
    records = records.filter(r => {
      const d = new Date(r.date)
      return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year)
    })
  }
  res.json(records)
})

// POST record attendance
router.post('/', async (req, res) => {
  const { employeeId, date, checkIn, checkOut, status, notes } = req.body
  if (!employeeId || !date) return res.status(400).json({ error: 'الموظف والتاريخ مطلوبان' })

  const emp = db.data.employees.find(e => e.id === employeeId)
  if (!emp) return res.status(404).json({ error: 'الموظف غير موجود' })

  // Remove existing record for same day
  const existing = db.data.attendance.findIndex(r => r.employeeId === employeeId && r.date === date)
  if (existing !== -1) db.data.attendance.splice(existing, 1)

  // Calculate hours worked and late minutes
  let hoursWorked = 0
  let lateMinutes = 0
  const workStartTime = '09:00'

  if (checkIn && checkOut) {
    const [inH, inM] = checkIn.split(':').map(Number)
    const [outH, outM] = checkOut.split(':').map(Number)
    hoursWorked = (outH * 60 + outM - inH * 60 - inM) / 60
    hoursWorked = Math.max(0, hoursWorked)

    const [startH, startM] = workStartTime.split(':').map(Number)
    const lateMs = (inH * 60 + inM) - (startH * 60 + startM)
    lateMinutes = Math.max(0, lateMs)
  }

  const record = {
    id: crypto.randomUUID(),
    employeeId,
    employeeName: emp.name,
    date,
    checkIn: checkIn || null,
    checkOut: checkOut || null,
    status: status || (checkIn ? 'present' : 'absent'), // present | absent | late | halfday
    hoursWorked: Math.round(hoursWorked * 100) / 100,
    lateMinutes,
    notes: notes || '',
    createdAt: new Date().toISOString()
  }

  db.data.attendance.push(record)
  await db.write()
  res.status(201).json(record)
})

// PUT update attendance
router.put('/:id', async (req, res) => {
  const idx = db.data.attendance.findIndex(r => r.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'السجل غير موجود' })

  const rec = db.data.attendance[idx]
  const { checkIn, checkOut, status, notes } = req.body

  let hoursWorked = rec.hoursWorked
  let lateMinutes = rec.lateMinutes

  const ci = checkIn ?? rec.checkIn
  const co = checkOut ?? rec.checkOut

  if (ci && co) {
    const [inH, inM] = ci.split(':').map(Number)
    const [outH, outM] = co.split(':').map(Number)
    hoursWorked = Math.max(0, (outH * 60 + outM - inH * 60 - inM) / 60)
    lateMinutes = Math.max(0, (inH * 60 + inM) - (9 * 60))
  }

  db.data.attendance[idx] = {
    ...rec,
    checkIn: checkIn ?? rec.checkIn,
    checkOut: checkOut ?? rec.checkOut,
    status: status ?? rec.status,
    notes: notes ?? rec.notes,
    hoursWorked: Math.round(hoursWorked * 100) / 100,
    lateMinutes,
    updatedAt: new Date().toISOString()
  }
  await db.write()
  res.json(db.data.attendance[idx])
})

// DELETE
router.delete('/:id', async (req, res) => {
  const idx = db.data.attendance.findIndex(r => r.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'السجل غير موجود' })
  db.data.attendance.splice(idx, 1)
  await db.write()
  res.json({ message: 'تم الحذف' })
})

// GET summary for employee in a month
router.get('/summary/:employeeId', (req, res) => {
  const { month, year } = req.query
  const { employeeId } = req.params

  let records = db.data.attendance.filter(r => r.employeeId === employeeId)
  if (month && year) {
    records = records.filter(r => {
      const d = new Date(r.date)
      return d.getMonth() + 1 === Number(month) && d.getFullYear() === Number(year)
    })
  }

  const summary = {
    total: records.length,
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late' || r.lateMinutes > 0).length,
    halfday: records.filter(r => r.status === 'halfday').length,
    totalHours: Math.round(records.reduce((s, r) => s + r.hoursWorked, 0) * 100) / 100,
    totalLateMinutes: records.reduce((s, r) => s + r.lateMinutes, 0)
  }
  res.json(summary)
})

export default router
