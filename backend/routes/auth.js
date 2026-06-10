import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db } from '../db.js'
import { generateToken } from '../middleware/auth.js'

const router = Router()

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'البريد وكلمة المرور مطلوبان' })

  const user = db.data.users.find(u => u.email === email)
  if (!user) return res.status(401).json({ error: 'بيانات غير صحيحة' })

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) return res.status(401).json({ error: 'بيانات غير صحيحة' })

  const { password: _, ...userWithoutPass } = user
  res.json({ token: generateToken(user), user: userWithoutPass })
})

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: 'جميع الحقول مطلوبة' })

  if (db.data.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'البريد مستخدم بالفعل' })
  }

  const user = {
    id: crypto.randomUUID(),
    name, email,
    password: await bcrypt.hash(password, 10),
    role: 'admin',
    createdAt: new Date().toISOString()
  }
  db.data.users.push(user)
  await db.write()

  const { password: _, ...userWithoutPass } = user
  res.json({ token: generateToken(user), user: userWithoutPass })
})

export default router
