import { Router } from 'express'
import db from '../db/database.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

// Save game record
router.post('/', authMiddleware, (req, res) => {
  const { score, lines, level, duration } = req.body
  const userId = req.user.id

  if (score === undefined || lines === undefined || level === undefined || duration === undefined) {
    return res.status(400).json({ error: '缺少游戏数据' })
  }

  const result = db.prepare(`
    INSERT INTO games (user_id, score, lines, level, duration)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, score, lines, level, duration)

  res.json({
    message: '游戏记录保存成功',
    id: result.lastInsertRowid
  })
})

// Get game history
router.get('/', authMiddleware, (req, res) => {
  const userId = req.user.id
  const limit = parseInt(req.query.limit) || 20

  const games = db.prepare(`
    SELECT id, score, lines, level, duration, played_at
    FROM games
    WHERE user_id = ?
    ORDER BY played_at DESC
    LIMIT ?
  `).all(userId, limit)

  res.json(games)
})

// Get stats
router.get('/stats', authMiddleware, (req, res) => {
  const userId = req.user.id

  const stats = db.prepare(`
    SELECT
      COUNT(*) as totalGames,
      COALESCE(MAX(score), 0) as highScore,
      COALESCE(SUM(lines), 0) as totalLines,
      COALESCE(AVG(score), 0) as avgScore,
      COALESCE(MAX(level), 0) as maxLevel,
      COALESCE(SUM(duration), 0) as totalDuration
    FROM games
    WHERE user_id = ?
  `).get(userId)

  res.json(stats)
})

export default router
