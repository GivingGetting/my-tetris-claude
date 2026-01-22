import express from 'express'
import cors from 'cors'
import { initDatabase } from './db/database.js'
import authRoutes from './routes/auth.js'
import gamesRoutes from './routes/games.js'

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/games', gamesRoutes)

// Stats route (redirect to games/stats)
app.get('/api/stats', (req, res, next) => {
  req.url = '/api/games/stats'
  app._router.handle(req, res, next)
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: '服务器内部错误' })
})

// Initialize database and start server
async function start() {
  try {
    await initDatabase()
    console.log('Database initialized')

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Failed to initialize database:', err)
    process.exit(1)
  }
}

start()
