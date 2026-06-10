import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import employeeRoutes from './routes/employees.js'
import attendanceRoutes from './routes/attendance.js'
import salaryRoutes from './routes/salaries.js'

dotenv.config()

// Initialize DB
await import('./db.js')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }))
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/salaries', salaryRoutes)

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'HR System Running' }))

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
  console.log(`📧 Default admin: admin@hr.com / admin123`)
})
