import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'hr_secret_2024'

export function authMiddleware(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'غير مصرح' })
  }
  try {
    const token = auth.split(' ')[1]
    req.user = jwt.verify(token, SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'توكن غير صالح' })
  }
}

export function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' })
}
