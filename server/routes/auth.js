import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db/database.js'
import { generateToken, authMiddleware } from '../middleware/auth.js'

const router = Router()

// Register
router.post('/register', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' })
  }

  if (username.length < 3) {
    return res.status(400).json({ error: '用户名至少3个字符' })
  }

  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少6个字符' })
  }

  // Check if user exists
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
  if (existing) {
    return res.status(400).json({ error: '用户名已存在' })
  }

  // Hash password and create user
  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db.prepare(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)'
  ).run(username, passwordHash)

  res.json({
    message: '注册成功',
    user: { id: result.lastInsertRowid, username }
  })
})

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' })
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user) {
    return res.status(401).json({ error: '用户名或密码错误' })
  }

  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: '用户名或密码错误' })
  }

  // Record login
  db.prepare('INSERT INTO login_records (user_id) VALUES (?)').run(user.id)

  const token = generateToken(user)

  res.json({
    message: '登录成功',
    token,
    user: { id: user.id, username: user.username }
  })
})

// Logout
router.post('/logout', authMiddleware, (req, res) => {
  // Update the latest login record with logout time
  db.prepare(`
    UPDATE login_records
    SET logout_at = CURRENT_TIMESTAMP
    WHERE user_id = ? AND logout_at IS NULL
  `).run(req.user.id)

  res.json({ message: '登出成功' })
})

export default router
