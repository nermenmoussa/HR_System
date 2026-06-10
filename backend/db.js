import { JSONFilePreset } from 'lowdb/node'
import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcryptjs'

const defaultData = {
  users: [],
  employees: [],
  attendance: [],
  salaries: [],
  deductions: []
}

export const db = await JSONFilePreset('db.json', defaultData)

// seed admin user if not exists
const admin = db.data.users.find(u => u.role === 'admin')
if (!admin) {
  db.data.users.push({
    id: uuidv4(),
    name: 'مدير النظام',
    email: 'admin@hr.com',
    password: await bcrypt.hash('admin123', 10),
    role: 'admin',
    createdAt: new Date().toISOString()
  })
  await db.write()
}
