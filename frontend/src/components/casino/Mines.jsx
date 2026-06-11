import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Config ──────────────────────────────────────────────────────
const GRID = 5
const TOTAL = GRID * GRID
const MIN_MINES = 1
const MAX_MINES = 24
const MINE_OPTIONS = [1, 3, 5, 10, 15, 20, 24]

// Gems pool for revealed tiles
const GEMS = ['💎', '💠', '🔷', '✨', '⭐', '🌟']

// ─── Multiplier calculation (provably fair, house edge ~3%) ──────
function calcMultiplier(minesCount, revealedCount) {
  if (revealedCount === 0) return 1
  const safeMines = Math.max(0, Math.min(minesCount, TOTAL - 1))
  const safeRevealed = Math.max(0, revealedCount)
  const safeRemaining = TOTAL - safeMines - safeRevealed
  if (safeRemaining < 0) return 0
  let mult = 1
  for (let i = 0; i < safeRevealed; i++) {
    const divisor = TOTAL - safeMines - i
    mult *= divisor > 0 ? (TOTAL - i) / divisor : 1
  }
  const result = mult * 0.97
  return isFinite(result) ? result : 0
}

function nextMultiplier(minesCount, currentRevealed) {
  const safeMines = Math.max(0, Math.min(minesCount, TOTAL - 1))
  const safeRevealed = Math.max(0, currentRevealed)
  if (safeRevealed >= TOTAL - safeMines) return 0
  const safeLeft = TOTAL - safeMines - safeRevealed
  const totalLeft = TOTAL - safeRevealed
  if (safeLeft <= 0) return 0
  const result = (totalLeft / safeLeft) * 0.97
  return isFinite(result) ? result : 0
}

// ─── Explosion Particles ─────────────────────────────────────────
function Explosion({ x, y }) {
  const particles = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      angle: (i / 20) * Math.PI * 2 + Math.random() * 0.3,
      speed: 40 + Math.random() * 80,
      size: 3 + Math.random() * 6,
      color: ['#FF4444', '#FF8800', '#FFAA00', '#FF6666', '#CC2200'][i % 5],
      delay: Math.random() * 0.1,
    })), []
  )

  return (
    <div className="absolute inset-0 pointer-events-none z-30" style={{ left: x, top: y }}>
      {particles.map((p, i) => (
        <motion.div
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: Math.cos(p.angle) * p.speed,
            y: Math.sin(p.angle) * p.speed,
            opacity: 0,
            scale: 0.2,
          }}
          transition={{ duration: 0.7, delay: p.delay, ease: 'easeOut' }}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 6px ${p.color}`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Win Particles ───────────────────────────────────────────────
function GemBurst({ active }) {
  const items = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.3,
      dur: 1.5 + Math.random() * 1.5,
      emoji: GEMS[i % GEMS.length],
      size: 14 + Math.random() * 12,
      drift: -20 + Math.random() * 40,
    })), []
  )

  return (
    <AnimatePresence>
      {active && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {items.map(g => (
            <motion.div
              key={g.id}
              initial={{ y: -30, x: `${g.x}vw`, opacity: 1, scale: 1, rotate: 0 }}
              animate={{
                y: '110vh',
                x: `${g.x + g.drift}vw`,
                opacity: [1, 1, 0],
                scale: [1, 1.3, 0.5],
                rotate: 360,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: g.dur, delay: g.delay, ease: 'easeOut' }}
              className="absolute text-2xl"
              style={{ fontSize: g.size }}
            >
              {g.emoji}
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}

// ─── Single Tile ─────────────────────────────────────────────────
function Tile({ index, state, onClick, disabled, minesCount }) {
  const isMine = state === 'mine'
  const isGem = state === 'gem'
  const isRevealed = isMine || isGem
  const isDead = state === 'dead' // other mine revealed after loss
  const isSafe = state === 'safe' // safe unrevealed shown after loss

  const [showExplosion, setShowExplosion] = useState(false)

  useEffect(() => {
    if (isMine) {
      setShowExplosion(true)
      const t = setTimeout(() => setShowExplosion(false), 1000)
      return () => clearTimeout(t)
    }
  }, [isMine])

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || isRevealed}
      whileHover={!disabled && !isRevealed ? { scale: 1.06, y: -2 } : {}}
      whileTap={!disabled && !isRevealed ? { scale: 0.95 } : {}}
      initial={{ scale: 0, rotate: -180 }}
      animate={{
        scale: 1,
        rotate: 0,
        ...(isRevealed ? { rotateY: 180 } : {}),
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 25, delay: index * 0.01 }}
      className={cn(
        'relative w-full aspect-square rounded-xl border-2 font-bold text-lg flex items-center justify-center transition-colors duration-200 overflow-hidden',
        // Default unrevealed
        !isRevealed && !isSafe && !isDead &&
          'bg-gradient-to-br from-slate-800/60 via-slate-700/40 to-slate-800/60 border-indigo-500/15 hover:border-indigo-400/30 hover:bg-gradient-to-br hover:from-indigo-900/30 hover:via-slate-700/50 hover:to-indigo-900/30 cursor-pointer',
        // Gem revealed
        isGem &&
          'bg-gradient-to-br from-cyan-500/20 via-blue-500/15 to-indigo-500/20 border-cyan-400/30',
        // Mine (the one you hit)
        isMine &&
          'bg-gradient-to-br from-red-600/30 via-red-500/20 to-red-700/30 border-red-500/40',
        // Dead mines (shown after loss)
        isDead &&
          'bg-red-900/15 border-red-500/20',
        // Safe tiles (shown after loss)
        isSafe &&
          'bg-slate-800/20 border-white/[0.04]',
        disabled && !isRevealed && 'cursor-not-allowed',
      )}
      style={{ perspective: '600px', transformStyle: 'preserve-3d' }}
    >
      {/* Tile back pattern */}
      {!isRevealed && !isSafe && !isDead && (
        <div className="absolute inset-[5px] rounded-lg border border-dashed border-white/[0.06]" />
      )}

      {/* Shimmer on unrevealed */}
      {!isRevealed && !isSafe && !isDead && !disabled && (
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-400/5 to-transparent"
        />
      )}

      {/* Gem content */}
      {isGem && (
        <motion.span
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="text-2xl"
        >
          💎
        </motion.span>
      )}

      {/* Mine content */}
      {isMine && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.5, 1] }}
          transition={{ duration: 0.4, ease: 'backOut' }}
          className="text-2xl"
        >
          💣
        </motion.span>
      )}

      {/* Dead mines (after loss) */}
      {isDead && <span className="text-base opacity-50">💣</span>}
      {/* Safe unrevealed (after loss) */}
      {isSafe && <span className="text-base opacity-20">💎</span>}

      {/* Explosion effect */}
      {showExplosion && <Explosion x="50%" y="50%" />}
    </motion.button>
  )
}

// ─── Game States ─────────────────────────────────────────────────
// idle -> playing -> won/lost
// tiles: null = unrevealed, 'gem' = revealed safe, 'mine' = hit mine, 'dead' = other mines, 'safe' = unrevealed safe

// ─── Mines Game ──────────────────────────────────────────────────
export function Mines() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [betAmount, setBetAmount] = useState(10)
  const [mineCount, setMineCount] = useState(5)
  const [gameState, setGameState] = useState('idle') // idle | playing | won | lost
  const [minePositions, setMinePositions] = useState(new Set())
  const [revealed, setRevealed] = useState({})
  const [revealedCount, setRevealedCount] = useState(0)
  const [showGemBurst, setShowGemBurst] = useState(false)
  const [showWinOverlay, setShowWinOverlay] = useState(false)
  const [showLossOverlay, setShowLossOverlay] = useState(false)
  const [totalWinnings, setTotalWinnings] = useState(0)

  const multiplier = useMemo(() =>
    gameState === 'idle' ? calcMultiplier(mineCount, 0) : calcMultiplier(mineCount, revealedCount)
  , [mineCount, revealedCount, gameState])

  const nextMult = useMemo(() =>
    nextMultiplier(mineCount, revealedCount)
  , [mineCount, revealedCount])

  const potentialWin = useMemo(() =>
    Math.floor(betAmount * multiplier)
  , [betAmount, multiplier])

  const startGame = useCallback(() => {
    if (!canAfford(betAmount)) return

    addBalance(-betAmount)

    // Generate mine positions
    const positions = new Set()
    while (positions.size < mineCount) {
      positions.add(Math.floor(Math.random() * TOTAL))
    }

    setMinePositions(positions)
    setRevealed({})
    setRevealedCount(0)
    setGameState('playing')
    setTotalWinnings(0)
    setShowWinOverlay(false)
    setShowLossOverlay(false)
  }, [betAmount, mineCount, canAfford, addBalance])

  const revealTile = useCallback((index) => {
    if (gameState !== 'playing' || revealed[index]) return

    if (minePositions.has(index)) {
      // Hit a mine!
      const newRevealed = { ...revealed, [index]: 'mine' }
      // Reveal all other mines and safe tiles
      minePositions.forEach(pos => {
        if (pos !== index && !revealed[pos]) newRevealed[pos] = 'dead'
      })
      // Mark remaining safe tiles
      for (let i = 0; i < TOTAL; i++) {
        if (!newRevealed[i] && !minePositions.has(i)) newRevealed[i] = 'safe'
      }
      setRevealed(newRevealed)
      setGameState('lost')
      setShowLossOverlay(true)
      setTimeout(() => setShowLossOverlay(false), 3000)
    } else {
      // Safe!
      const newRevealed = { ...revealed, [index]: 'gem' }
      const newCount = revealedCount + 1
      setRevealed(newRevealed)
      setRevealedCount(newCount)

      // Check if all safe tiles revealed
      const safeTiles = TOTAL - mineCount
      if (newCount >= safeTiles) {
        // Auto cashout on max reveal
        const winAmount = Math.floor(betAmount * calcMultiplier(mineCount, newCount))
        addBalance(winAmount)
        setTotalWinnings(winAmount)
        setGameState('won')
        setShowGemBurst(true)
        setShowWinOverlay(true)
        setTimeout(() => { setShowGemBurst(false); setShowWinOverlay(false) }, 3500)
      }
    }
  }, [gameState, revealed, minePositions, revealedCount, betAmount, mineCount, addBalance])

  const cashOut = useCallback(() => {
    if (gameState !== 'playing' || revealedCount === 0) return

    const winAmount = Math.floor(betAmount * multiplier)
    addBalance(winAmount)
    setTotalWinnings(winAmount)
    setGameState('won')

    // Reveal remaining
    const newRevealed = { ...revealed }
    minePositions.forEach(pos => {
      if (!newRevealed[pos]) newRevealed[pos] = 'dead'
    })
    for (let i = 0; i < TOTAL; i++) {
      if (!newRevealed[i]) newRevealed[i] = 'safe'
    }
    setRevealed(newRevealed)

    setShowGemBurst(true)
    setShowWinOverlay(true)
    setTimeout(() => { setShowGemBurst(false); setShowWinOverlay(false) }, 3500)
  }, [gameState, revealedCount, betAmount, multiplier, revealed, minePositions, addBalance])

  const BET_OPTIONS = [5, 10, 25, 50, 100, 250]

  // Risk level text
  const riskLevel = useMemo(() => {
    if (mineCount <= 3) return { text: 'Низкий', color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
    if (mineCount <= 10) return { text: 'Средний', color: 'text-amber-400', bg: 'bg-amber-500/10' }
    if (mineCount <= 18) return { text: 'Высокий', color: 'text-orange-400', bg: 'bg-orange-500/10' }
    return { text: 'Экстрим', color: 'text-red-400', bg: 'bg-red-500/10' }
  }, [mineCount])

  return (
    <div className="flex flex-col items-center gap-6">
      <GemBurst active={showGemBurst} />

      {/* Win overlay */}
      <AnimatePresence>
        {showWinOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0, rotate: -15 }}
              animate={{ scale: [0, 1.2, 1], rotate: [0, 3, 0] }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'backOut' }}
              className="relative"
            >
              <motion.div
                animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
                transition={{ duration: 1.5, repeat: 2 }}
                className="absolute inset-0 rounded-full border-2 border-cyan-400/50"
              />
              <div className="px-12 py-8 rounded-3xl bg-gradient-to-br from-cyan-950/90 via-blue-900/80 to-indigo-950/90 border-2 border-cyan-400/30 backdrop-blur-xl shadow-[0_0_80px_rgba(34,211,238,0.2)] text-center">
                <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.8, repeat: Infinity, repeatType: 'mirror' }}>
                  <p className="text-6xl mb-3">💎</p>
                </motion.div>
                <p className="text-cyan-300/70 text-sm font-bold uppercase tracking-widest mb-1">Кэшаут!</p>
                <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-200 to-cyan-300">
                  +{totalWinnings.toLocaleString()}
                </p>
                <p className="text-cyan-400/50 text-sm mt-1 font-bold">E-баллов</p>
                <p className="text-cyan-300/40 text-xs mt-2">Множитель: x{multiplier.toFixed(2)}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loss overlay */}
      <AnimatePresence>
        {showLossOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1.1, 1], opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.5, ease: 'backOut' }}
              className="relative"
            >
              <div className="px-10 py-7 rounded-3xl bg-gradient-to-br from-red-950/90 via-red-900/80 to-red-950/90 border-2 border-red-500/30 backdrop-blur-xl shadow-[0_0_60px_rgba(220,38,38,0.2)] text-center">
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5, repeat: 2 }}>
                  <p className="text-5xl mb-2">💥</p>
                </motion.div>
                <p className="text-red-400/70 text-sm font-bold uppercase tracking-widest mb-1">Бум!</p>
                <p className="text-2xl font-black text-red-300">Попал на мину!</p>
                <p className="text-red-400/40 text-xs mt-2">-{betAmount} E</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Main Game Area ─────────────────────────────────── */}
      <div className="w-full max-w-lg">
        {/* Top panel: settings */}
        <div className="rounded-2xl border border-indigo-500/10 bg-gradient-to-b from-[#0d1225] to-[#080c18] p-5 mb-4 shadow-[0_0_60px_rgba(99,102,241,0.04)]">

          {/* Bet amount */}
          <div className="mb-4">
            <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary mb-2 font-bold">Ставка</p>
            <div className="flex gap-1.5">
              {BET_OPTIONS.map(b => (
                <motion.button
                  key={b}
                  onClick={() => gameState === 'idle' && setBetAmount(b)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={gameState !== 'idle'}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-xs font-bold transition-all border',
                    betAmount === b
                      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40 shadow-[0_0_12px_rgba(99,102,241,0.15)]'
                      : 'bg-white/[0.03] text-text-tertiary border-white/[0.06] hover:border-indigo-400/20',
                    gameState !== 'idle' && 'opacity-50',
                  )}
                >{b}</motion.button>
              ))}
            </div>
          </div>

          {/* Mine count */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary font-bold">Кол-во мин</p>
              <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border', riskLevel.color, riskLevel.bg, 'border-current/20')}>
                {riskLevel.text} риск
              </span>
            </div>
            <div className="flex gap-1.5">
              {MINE_OPTIONS.map(m => (
                <motion.button
                  key={m}
                  onClick={() => gameState === 'idle' && setMineCount(m)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={gameState !== 'idle'}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-xs font-bold transition-all border',
                    mineCount === m
                      ? 'bg-red-500/15 text-red-300 border-red-400/40 shadow-[0_0_12px_rgba(239,68,68,0.15)]'
                      : 'bg-white/[0.03] text-text-tertiary border-white/[0.06] hover:border-red-400/20',
                    gameState !== 'idle' && 'opacity-50',
                  )}
                >{m} 💣</motion.button>
              ))}
            </div>
          </div>

          {/* Multiplier display */}
          <div className="flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/[0.04] p-3">
            <div>
              <p className="text-[8px] uppercase tracking-[0.15em] text-text-tertiary font-bold">Множитель</p>
              <motion.p
                key={multiplier.toFixed(2)}
                initial={{ y: -5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400"
              >
                x{multiplier.toFixed(2)}
              </motion.p>
            </div>
            <div className="text-right">
              <p className="text-[8px] uppercase tracking-[0.15em] text-text-tertiary font-bold">Следующий</p>
              <p className="text-lg font-bold text-cyan-400/60 tabular-nums">
                x{nextMult > 0 ? (multiplier * nextMult).toFixed(2) : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[8px] uppercase tracking-[0.15em] text-text-tertiary font-bold">Выигрыш</p>
              <motion.p
                key={potentialWin}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-lg font-black text-amber-400 tabular-nums"
              >
                {potentialWin} E
              </motion.p>
            </div>
          </div>

          {/* Progress bar: how many safe tiles found */}
          {gameState === 'playing' && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] text-text-tertiary">Раскрыто: {revealedCount}/{TOTAL - mineCount}</span>
                <span className="text-[9px] text-cyan-400/60">Ещё {TOTAL - mineCount - revealedCount} безопасных</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                <motion.div
                  animate={{ width: `${(revealedCount / (TOTAL - mineCount)) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* ─── Grid ────────────────────────────────────── */}
        <div className="rounded-2xl border border-indigo-500/10 bg-gradient-to-b from-[#0b1020] to-[#080c18] p-4 shadow-[0_0_60px_rgba(99,102,241,0.04)] mb-4 relative overflow-hidden">
          {/* Grid background pattern */}
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />

          <div className="relative z-10 grid grid-cols-5 gap-2">
            {Array.from({ length: TOTAL }, (_, i) => (
              <Tile
                key={i}
                index={i}
                state={revealed[i] || null}
                onClick={() => revealTile(i)}
                disabled={gameState !== 'playing'}
                minesCount={mineCount}
              />
            ))}
          </div>
        </div>

        {/* ─── Action Button ──────────────────────────── */}
        <div className="flex gap-3">
          {gameState === 'idle' && (
            <motion.button
              onClick={startGame}
              disabled={!canAfford(betAmount)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'flex-1 py-4 rounded-xl text-base font-black tracking-wider transition-all relative overflow-hidden',
                canAfford(betAmount)
                  ? 'text-black shadow-[0_4px_30px_rgba(99,102,241,0.25)]'
                  : 'bg-gray-800/50 text-gray-600 cursor-not-allowed',
              )}
            >
              {canAfford(betAmount) && (
                <>
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-600 -z-10 rounded-xl" />
                </>
              )}
              <span className="relative z-10">
                💎 ИГРАТЬ — {betAmount} E
              </span>
            </motion.button>
          )}

          {gameState === 'playing' && (
            <>
              <motion.button
                onClick={cashOut}
                disabled={revealedCount === 0}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'flex-1 py-4 rounded-xl text-base font-black tracking-wider transition-all relative overflow-hidden',
                  revealedCount > 0
                    ? 'text-black shadow-[0_4px_30px_rgba(34,211,238,0.25)]'
                    : 'bg-gray-800/50 text-gray-600 cursor-not-allowed',
                )}
              >
                {revealedCount > 0 && (
                  <>
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-teal-400 to-cyan-500 -z-10 rounded-xl" />
                  </>
                )}
                <span className="relative z-10">
                  {revealedCount > 0 ? `💰 ЗАБРАТЬ +${potentialWin} E` : 'Раскройте плитку'}
                </span>
              </motion.button>
            </>
          )}

          {(gameState === 'won' || gameState === 'lost') && (
            <motion.button
              onClick={() => { setGameState('idle'); setRevealed({}); setRevealedCount(0); setMinePositions(new Set()) }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 py-4 rounded-xl text-base font-black tracking-wider transition-all relative overflow-hidden text-black shadow-[0_4px_30px_rgba(99,102,241,0.25)]"
            >
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-600 -z-10 rounded-xl" />
              <span className="relative z-10">
                🔄 ИГРАТЬ ЕЩЁ
              </span>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  )
}
