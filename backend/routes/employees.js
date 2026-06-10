import { Router } from 'express'
import { db } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()
router.use(authMiddleware)

// GET all employees
router.get('/', (req, res) => {
  res.json(db.data.employees)
})

// GET single employee
router.get('/:id', (req, res) => {
  const emp = db.data.employees.find(e => e.id === req.params.id)
  if (!emp) return res.status(404).json({ error: 'الموظف غير موجود' })
  res.json(emp)
})

// POST create employee
router.post('/', async (req, res) => {
  const { name, position, department, phone, email, baseSalary, hireDate } = req.body
  if (!name || !position || !department || baseSalary === undefined) {
    return res.status(400).json({ error: 'الاسم والوظيفة والقسم والراتب مطلوبان' })
  }

  const employee = {
    id: crypto.randomUUID(),
    name, position, department,
    phone: phone || '',
    email: email || '',
    baseSalary: Number(baseSalary),
    hireDate: hireDate || new Date().toISOString().split('T')[0],
    status: 'active',
    createdAt: new Date().toISOString()
  }
  db.data.employees.push(employee)
  await db.write()
  res.status(201).json(employee)
})

// PUT update employee
router.put('/:id', async (req, res) => {
  const idx = db.data.employees.findIndex(e => e.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'الموظف غير موجود' })

  const { name, position, department, phone, email, baseSalary, hireDate, status } = req.body
  const emp = db.data.employees[idx]

  db.data.employees[idx] = {
    ...emp,
    name: name ?? emp.name,
    position: position ?? emp.position,
    department: department ?? emp.department,
    phone: phone ?? emp.phone,
    email: email ?? emp.email,
    baseSalary: baseSalary !== undefined ? Number(baseSalary) : emp.baseSalary,
    hireDate: hireDate ?? emp.hireDate,
    status: status ?? emp.status,
    updatedAt: new Date().toISOString()
  }
  await db.write()
  res.json(db.data.employees[idx])
})

// DELETE employee
router.delete('/:id', async (req, res) => {
  const idx = db.data.employees.findIndex(e => e.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'الموظف غير موجود' })

  db.data.employees.splice(idx, 1)
  await db.write()
  res.json({ message: 'تم حذف الموظف' })
})

export default router
