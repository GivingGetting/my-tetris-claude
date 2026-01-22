# 俄罗斯方块 (Tetris) Web Game

## Project Structure

- `client/` - React + Vite frontend with Supabase integration
- `server/` - Legacy Node.js backend (optional, not needed with Supabase)

## Development

```bash
cd client
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
npm run dev
```

Frontend runs on http://localhost:5173

## Deployment

Deploy to Vercel with environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Game Controls

- Arrow Left/Right - Move piece
- Arrow Up - Rotate
- Arrow Down - Soft drop
- Space - Hard drop
- P - Pause
