import { useRef, useEffect, useCallback } from 'react'
import useTetris from '../../hooks/useTetris'
import { saveGame } from '../../services/api'
import './Game.css'

const CELL_SIZE = 30
const BOARD_WIDTH = 10
const BOARD_HEIGHT = 20
const PREVIEW_SIZE = 4

export default function Game({ user }) {
  const canvasRef = useRef(null)
  const previewCanvasRef = useRef(null)

  const handleGameOver = useCallback(async (gameData) => {
    if (user) {
      try {
        await saveGame(gameData)
      } catch (err) {
        console.error('Failed to save game:', err)
      }
    }
  }, [user])

  const {
    board,
    currentPiece,
    nextPiece,
    score,
    lines,
    level,
    gameState,
    startGame,
    pauseGame,
    getGhostY
  } = useTetris(handleGameOver)

  // Draw main game board
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    // Clear canvas
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = '#2a2a4a'
    ctx.lineWidth = 1
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      ctx.beginPath()
      ctx.moveTo(x * CELL_SIZE, 0)
      ctx.lineTo(x * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE)
      ctx.stroke()
    }
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * CELL_SIZE)
      ctx.lineTo(BOARD_WIDTH * CELL_SIZE, y * CELL_SIZE)
      ctx.stroke()
    }

    // Draw board cells
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (board[y][x]) {
          drawCell(ctx, x, y, board[y][x])
        }
      }
    }

    // Draw ghost piece
    if (currentPiece && gameState === 'playing') {
      const ghostY = getGhostY()
      ctx.globalAlpha = 0.3
      for (let r = 0; r < currentPiece.shape.length; r++) {
        for (let c = 0; c < currentPiece.shape[r].length; c++) {
          if (currentPiece.shape[r][c]) {
            drawCell(ctx, currentPiece.x + c, ghostY + r, currentPiece.color)
          }
        }
      }
      ctx.globalAlpha = 1
    }

    // Draw current piece
    if (currentPiece) {
      for (let r = 0; r < currentPiece.shape.length; r++) {
        for (let c = 0; c < currentPiece.shape[r].length; c++) {
          if (currentPiece.shape[r][c] && currentPiece.y + r >= 0) {
            drawCell(ctx, currentPiece.x + c, currentPiece.y + r, currentPiece.color)
          }
        }
      }
    }

    // Draw overlay for paused/game over
    if (gameState === 'paused') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#fff'
      ctx.font = '24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('暂停', canvas.width / 2, canvas.height / 2)
      ctx.font = '14px sans-serif'
      ctx.fillText('按 P 继续', canvas.width / 2, canvas.height / 2 + 30)
    }

    if (gameState === 'over') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#ff4444'
      ctx.font = '28px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 20)
      ctx.fillStyle = '#fff'
      ctx.font = '18px sans-serif'
      ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20)
      ctx.font = '14px sans-serif'
      ctx.fillText('按 Enter 重新开始', canvas.width / 2, canvas.height / 2 + 50)
    }

    if (gameState === 'idle') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#00d4ff'
      ctx.font = '24px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('俄罗斯方块', canvas.width / 2, canvas.height / 2 - 30)
      ctx.fillStyle = '#fff'
      ctx.font = '14px sans-serif'
      ctx.fillText('按 Enter 开始游戏', canvas.width / 2, canvas.height / 2 + 10)
    }
  }, [board, currentPiece, gameState, score, getGhostY])

  // Draw preview
  useEffect(() => {
    const canvas = previewCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (nextPiece) {
      const offsetX = (PREVIEW_SIZE - nextPiece.shape[0].length) / 2
      const offsetY = (PREVIEW_SIZE - nextPiece.shape.length) / 2

      for (let r = 0; r < nextPiece.shape.length; r++) {
        for (let c = 0; c < nextPiece.shape[r].length; c++) {
          if (nextPiece.shape[r][c]) {
            drawCell(ctx, offsetX + c, offsetY + r, nextPiece.color, CELL_SIZE * 0.8)
          }
        }
      }
    }
  }, [nextPiece])

  function drawCell(ctx, x, y, color, size = CELL_SIZE) {
    const padding = 2
    ctx.fillStyle = color
    ctx.fillRect(
      x * size + padding,
      y * size + padding,
      size - padding * 2,
      size - padding * 2
    )

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.fillRect(
      x * size + padding,
      y * size + padding,
      size - padding * 2,
      4
    )
    ctx.fillRect(
      x * size + padding,
      y * size + padding,
      4,
      size - padding * 2
    )

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.fillRect(
      x * size + padding,
      y * size + size - padding - 4,
      size - padding * 2,
      4
    )
    ctx.fillRect(
      x * size + size - padding - 4,
      y * size + padding,
      4,
      size - padding * 2
    )
  }

  return (
    <div className="game-container">
      <div className="game-board">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH * CELL_SIZE}
          height={BOARD_HEIGHT * CELL_SIZE}
        />
      </div>

      <div className="game-sidebar">
        <div className="game-info">
          <div className="info-item">
            <label>得分</label>
            <span>{score}</span>
          </div>
          <div className="info-item">
            <label>行数</label>
            <span>{lines}</span>
          </div>
          <div className="info-item">
            <label>等级</label>
            <span>{level}</span>
          </div>
        </div>

        <div className="next-piece">
          <label>下一个</label>
          <canvas
            ref={previewCanvasRef}
            width={PREVIEW_SIZE * CELL_SIZE * 0.8}
            height={PREVIEW_SIZE * CELL_SIZE * 0.8}
          />
        </div>

        <div className="game-controls">
          {gameState === 'idle' && (
            <button onClick={startGame}>开始游戏</button>
          )}
          {gameState === 'playing' && (
            <button onClick={pauseGame}>暂停</button>
          )}
          {gameState === 'paused' && (
            <button onClick={pauseGame}>继续</button>
          )}
          {gameState === 'over' && (
            <button onClick={startGame}>重新开始</button>
          )}
        </div>

        <div className="game-instructions">
          <h4>操作说明</h4>
          <ul>
            <li><kbd>←</kbd> <kbd>→</kbd> 移动</li>
            <li><kbd>↑</kbd> 旋转</li>
            <li><kbd>↓</kbd> 加速下落</li>
            <li><kbd>空格</kbd> 硬降</li>
            <li><kbd>P</kbd> 暂停</li>
          </ul>
        </div>

        {!user && (
          <div className="login-prompt">
            登录后可保存游戏记录
          </div>
        )}
      </div>
    </div>
  )
}
