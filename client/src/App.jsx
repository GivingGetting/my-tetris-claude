import { useState, useEffect } from 'react'
import Game from './components/Game/Game'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import Stats from './components/Stats/Stats'
import { logout, onAuthStateChange } from './services/api'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('game') // 'game', 'login', 'register', 'stats'

  useEffect(() => {
    // Listen for auth state changes
    const { data: { subscription } } = onAuthStateChange((user) => {
      setUser(user)
      setLoading(false)
      if (user && view === 'login') {
        setView('game')
      }
    })

    return () => subscription.unsubscribe()
  }, [view])

  const handleLogin = (userData) => {
    setUser(userData)
    setView('game')
  }

  const handleLogout = async () => {
    await logout()
    setUser(null)
    setView('game')
  }

  const handleRegister = () => {
    setView('login')
  }

  const getDisplayName = () => {
    if (!user) return ''
    return user.user_metadata?.username || user.email?.split('@')[0] || '玩家'
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">加载中...</div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 onClick={() => setView('game')}>俄罗斯方块</h1>
        <nav>
          {user ? (
            <>
              <span className="username">欢迎, {getDisplayName()}</span>
              <button onClick={() => setView('stats')}>统计</button>
              <button onClick={handleLogout}>登出</button>
            </>
          ) : (
            <>
              <button onClick={() => setView('login')}>登录</button>
              <button onClick={() => setView('register')}>注册</button>
            </>
          )}
        </nav>
      </header>

      <main className="app-main">
        {view === 'game' && <Game user={user} />}
        {view === 'login' && (
          <Login
            onLogin={handleLogin}
            onSwitchToRegister={() => setView('register')}
          />
        )}
        {view === 'register' && (
          <Register
            onRegister={handleRegister}
            onSwitchToLogin={() => setView('login')}
          />
        )}
        {view === 'stats' && <Stats onBack={() => setView('game')} />}
      </main>
    </div>
  )
}

export default App
