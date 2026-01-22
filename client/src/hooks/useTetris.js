import { useState, useCallback, useEffect, useRef } from 'react'

const BOARD_WIDTH = 10
const BOARD_HEIGHT = 20

// Tetromino shapes
const TETROMINOES = {
  I: {
    shape: [[1, 1, 1, 1]],
    color: '#00f0f0'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#f0f000'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: '#a000f0'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: '#00f000'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: '#f00000'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: '#0000f0'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: '#f0a000'
  }
}

const TETROMINO_TYPES = Object.keys(TETROMINOES)

function createBoard() {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null))
}

function randomTetromino() {
  const type = TETROMINO_TYPES[Math.floor(Math.random() * TETROMINO_TYPES.length)]
  return {
    type,
    shape: TETROMINOES[type].shape,
    color: TETROMINOES[type].color,
    x: Math.floor(BOARD_WIDTH / 2) - Math.ceil(TETROMINOES[type].shape[0].length / 2),
    y: 0
  }
}

function rotateMatrix(matrix) {
  const rows = matrix.length
  const cols = matrix[0].length
  const rotated = Array(cols).fill(null).map(() => Array(rows).fill(0))
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = matrix[r][c]
    }
  }
  return rotated
}

function isValidPosition(board, piece, offsetX = 0, offsetY = 0) {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        const newX = piece.x + c + offsetX
        const newY = piece.y + r + offsetY
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return false
        }
        if (newY >= 0 && board[newY][newX]) {
          return false
        }
      }
    }
  }
  return true
}

function mergePieceToBoard(board, piece) {
  const newBoard = board.map(row => [...row])
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        const y = piece.y + r
        const x = piece.x + c
        if (y >= 0) {
          newBoard[y][x] = piece.color
        }
      }
    }
  }
  return newBoard
}

function clearLines(board) {
  let linesCleared = 0
  const newBoard = board.filter(row => {
    const isFull = row.every(cell => cell !== null)
    if (isFull) linesCleared++
    return !isFull
  })
  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null))
  }
  return { newBoard, linesCleared }
}

function calculateScore(lines, level) {
  const basePoints = [0, 100, 300, 500, 800]
  return basePoints[lines] * (level + 1)
}

export default function useTetris(onGameOver) {
  const [board, setBoard] = useState(createBoard)
  const [currentPiece, setCurrentPiece] = useState(null)
  const [nextPiece, setNextPiece] = useState(null)
  const [score, setScore] = useState(0)
  const [lines, setLines] = useState(0)
  const [level, setLevel] = useState(0)
  const [gameState, setGameState] = useState('idle') // 'idle', 'playing', 'paused', 'over'
  const [startTime, setStartTime] = useState(null)
  const [duration, setDuration] = useState(0)

  const dropTimeRef = useRef(null)
  const gameLoopRef = useRef(null)

  const getDropSpeed = useCallback(() => {
    return Math.max(100, 1000 - level * 100)
  }, [level])

  const startGame = useCallback(() => {
    const first = randomTetromino()
    const second = randomTetromino()
    setBoard(createBoard())
    setCurrentPiece(first)
    setNextPiece(second)
    setScore(0)
    setLines(0)
    setLevel(0)
    setGameState('playing')
    setStartTime(Date.now())
    setDuration(0)
  }, [])

  const pauseGame = useCallback(() => {
    if (gameState === 'playing') {
      setGameState('paused')
    } else if (gameState === 'paused') {
      setGameState('playing')
    }
  }, [gameState])

  const endGame = useCallback(() => {
    setGameState('over')
    const finalDuration = Math.floor((Date.now() - startTime) / 1000)
    setDuration(finalDuration)
    if (onGameOver) {
      onGameOver({ score, lines, level, duration: finalDuration })
    }
  }, [startTime, score, lines, level, onGameOver])

  const moveLeft = useCallback(() => {
    if (gameState !== 'playing' || !currentPiece) return
    if (isValidPosition(board, currentPiece, -1, 0)) {
      setCurrentPiece(prev => ({ ...prev, x: prev.x - 1 }))
    }
  }, [gameState, board, currentPiece])

  const moveRight = useCallback(() => {
    if (gameState !== 'playing' || !currentPiece) return
    if (isValidPosition(board, currentPiece, 1, 0)) {
      setCurrentPiece(prev => ({ ...prev, x: prev.x + 1 }))
    }
  }, [gameState, board, currentPiece])

  const rotate = useCallback(() => {
    if (gameState !== 'playing' || !currentPiece) return
    const rotated = rotateMatrix(currentPiece.shape)
    const rotatedPiece = { ...currentPiece, shape: rotated }

    // Try rotation, then wall kicks
    if (isValidPosition(board, rotatedPiece)) {
      setCurrentPiece(rotatedPiece)
    } else if (isValidPosition(board, rotatedPiece, -1, 0)) {
      setCurrentPiece({ ...rotatedPiece, x: rotatedPiece.x - 1 })
    } else if (isValidPosition(board, rotatedPiece, 1, 0)) {
      setCurrentPiece({ ...rotatedPiece, x: rotatedPiece.x + 1 })
    } else if (isValidPosition(board, rotatedPiece, -2, 0)) {
      setCurrentPiece({ ...rotatedPiece, x: rotatedPiece.x - 2 })
    } else if (isValidPosition(board, rotatedPiece, 2, 0)) {
      setCurrentPiece({ ...rotatedPiece, x: rotatedPiece.x + 2 })
    }
  }, [gameState, board, currentPiece])

  const moveDown = useCallback(() => {
    if (gameState !== 'playing' || !currentPiece) return false

    if (isValidPosition(board, currentPiece, 0, 1)) {
      setCurrentPiece(prev => ({ ...prev, y: prev.y + 1 }))
      return true
    } else {
      // Lock piece
      const newBoard = mergePieceToBoard(board, currentPiece)
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)

      setBoard(clearedBoard)
      setLines(prev => prev + linesCleared)
      setScore(prev => prev + calculateScore(linesCleared, level))

      if (linesCleared > 0) {
        setLevel(prev => Math.floor((lines + linesCleared) / 10))
      }

      // Spawn new piece
      if (!isValidPosition(clearedBoard, nextPiece)) {
        endGame()
        return false
      }

      setCurrentPiece(nextPiece)
      setNextPiece(randomTetromino())
      return false
    }
  }, [gameState, board, currentPiece, nextPiece, level, lines, endGame])

  const hardDrop = useCallback(() => {
    if (gameState !== 'playing' || !currentPiece) return

    let dropDistance = 0
    while (isValidPosition(board, currentPiece, 0, dropDistance + 1)) {
      dropDistance++
    }

    const droppedPiece = { ...currentPiece, y: currentPiece.y + dropDistance }
    const newBoard = mergePieceToBoard(board, droppedPiece)
    const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)

    setBoard(clearedBoard)
    setLines(prev => prev + linesCleared)
    setScore(prev => prev + calculateScore(linesCleared, level) + dropDistance * 2)

    if (linesCleared > 0) {
      setLevel(prev => Math.floor((lines + linesCleared) / 10))
    }

    // Spawn new piece
    if (!isValidPosition(clearedBoard, nextPiece)) {
      setCurrentPiece(droppedPiece)
      setTimeout(endGame, 100)
      return
    }

    setCurrentPiece(nextPiece)
    setNextPiece(randomTetromino())
  }, [gameState, board, currentPiece, nextPiece, level, lines, endGame])

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
        gameLoopRef.current = null
      }
      return
    }

    gameLoopRef.current = setInterval(() => {
      moveDown()
    }, getDropSpeed())

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
    }
  }, [gameState, getDropSpeed, moveDown])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing' && e.key !== 'Enter' && e.key !== 'p') return

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          moveLeft()
          break
        case 'ArrowRight':
          e.preventDefault()
          moveRight()
          break
        case 'ArrowUp':
          e.preventDefault()
          rotate()
          break
        case 'ArrowDown':
          e.preventDefault()
          moveDown()
          break
        case ' ':
          e.preventDefault()
          hardDrop()
          break
        case 'p':
        case 'P':
          e.preventDefault()
          pauseGame()
          break
        case 'Enter':
          if (gameState === 'idle' || gameState === 'over') {
            e.preventDefault()
            startGame()
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameState, moveLeft, moveRight, rotate, moveDown, hardDrop, pauseGame, startGame])

  // Get ghost piece position (preview where piece will land)
  const getGhostY = useCallback(() => {
    if (!currentPiece) return 0
    let ghostY = 0
    while (isValidPosition(board, currentPiece, 0, ghostY + 1)) {
      ghostY++
    }
    return currentPiece.y + ghostY
  }, [board, currentPiece])

  return {
    board,
    currentPiece,
    nextPiece,
    score,
    lines,
    level,
    gameState,
    duration,
    startGame,
    pauseGame,
    moveLeft,
    moveRight,
    rotate,
    moveDown,
    hardDrop,
    getGhostY
  }
}
