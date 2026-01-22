import { supabase } from './supabase'

// Auth functions
export async function register(email, password, username) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username }
    }
  })
  if (error) throw new Error(error.message)
  return data
}

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  if (error) throw new Error(error.message)
  return data
}

export async function logout() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
  return true
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user || null)
  })
}

// Game functions
export async function saveGame(gameData) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('未登录')

  const { data, error } = await supabase
    .from('games')
    .insert({
      user_id: user.id,
      score: gameData.score,
      lines: gameData.lines,
      level: gameData.level,
      duration: gameData.duration
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function getGames() {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .order('played_at', { ascending: false })
    .limit(20)

  if (error) throw new Error(error.message)
  return data
}

export async function getStats() {
  const { data: games, error } = await supabase
    .from('games')
    .select('*')

  if (error) throw new Error(error.message)

  if (!games || games.length === 0) {
    return {
      totalGames: 0,
      highScore: 0,
      totalLines: 0,
      avgScore: 0,
      maxLevel: 0,
      totalDuration: 0
    }
  }

  return {
    totalGames: games.length,
    highScore: Math.max(...games.map(g => g.score)),
    totalLines: games.reduce((sum, g) => sum + g.lines, 0),
    avgScore: games.reduce((sum, g) => sum + g.score, 0) / games.length,
    maxLevel: Math.max(...games.map(g => g.level)),
    totalDuration: games.reduce((sum, g) => sum + g.duration, 0)
  }
}

// Legacy compatibility
export function isLoggedIn() {
  return false // Will be handled by auth state
}
