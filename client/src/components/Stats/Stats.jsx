import { useState, useEffect } from 'react'
import { getStats, getGames } from '../../services/api'
import './Stats.css'

export default function Stats({ onBack }) {
  const [stats, setStats] = useState(null)
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, gamesData] = await Promise.all([
          getStats(),
          getGames()
        ])
        setStats(statsData)
        setGames(gamesData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="stats-container">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="stats-container">
        <div className="error">{error}</div>
        <button onClick={onBack}>返回游戏</button>
      </div>
    )
  }

  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="stats-container">
      <h2>游戏统计</h2>

      {stats && (
        <div className="stats-summary">
          <div className="stat-card">
            <label>总游戏次数</label>
            <span>{stats.totalGames}</span>
          </div>
          <div className="stat-card">
            <label>最高得分</label>
            <span className="highlight">{stats.highScore}</span>
          </div>
          <div className="stat-card">
            <label>总消行数</label>
            <span>{stats.totalLines}</span>
          </div>
          <div className="stat-card">
            <label>平均得分</label>
            <span>{Math.round(stats.avgScore)}</span>
          </div>
          <div className="stat-card">
            <label>最高等级</label>
            <span>{stats.maxLevel}</span>
          </div>
          <div className="stat-card">
            <label>总游戏时间</label>
            <span>{formatDuration(stats.totalDuration)}</span>
          </div>
        </div>
      )}

      <h3>游戏历史</h3>
      {games.length === 0 ? (
        <p className="no-games">还没有游戏记录</p>
      ) : (
        <div className="games-list">
          <table>
            <thead>
              <tr>
                <th>时间</th>
                <th>得分</th>
                <th>行数</th>
                <th>等级</th>
                <th>用时</th>
              </tr>
            </thead>
            <tbody>
              {games.map((game, idx) => (
                <tr key={game.id || idx}>
                  <td>{formatDate(game.played_at)}</td>
                  <td className="score">{game.score}</td>
                  <td>{game.lines}</td>
                  <td>{game.level}</td>
                  <td>{formatDuration(game.duration)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button className="back-btn" onClick={onBack}>返回游戏</button>
    </div>
  )
}
