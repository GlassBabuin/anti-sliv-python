import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Roulette Config ─────────────────────────────────────────────
const RED = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const WHEEL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
const N = WHEEL.length
const SEG = 360 / N

function numColor(n) { return n === 0 ? 'green' : RED.has(n) ? 'red' : 'black' }
function numBg(n) { return n === 0 ? '#059669' : RED.has(n) ? '#DC2626' : '#1a1a2e' }

const BETS = {
  red:    { label: 'Красное', icon: '🔴', x: 2, fn: n => n > 0 && RED.has(n) },
  black:  { label: 'Чёрное', icon: '⚫', x: 2, fn: n => n > 0 && !RED.has(n) },
  even:   { label: 'Чётное', icon: '⚖️', x: 2, fn: n => n > 0 && n % 2 === 0 },
  odd:    { label: 'Нечётное', icon: '🎲', x: 2, fn: n => n > 0 && n % 2 !== 0 },
  low:    { label: '1–18', icon: '⬇️', x: 2, fn: n => n >= 1 && n <= 18 },
  high:   { label: '19–36', icon: '⬆️', x: 2, fn: n => n >= 19 && n <= 36 },
  d1:     { label: '1 дюжина', icon: '①', x: 3, fn: n => n >= 1 && n <= 12 },
  d2:     { label: '2 дюжина', icon: '②', x: 3, fn: n => n >= 13 && n <= 24 },
  d3:     { label: '3 дюжина', icon: '③', x: 3, fn: n => n >= 25 && n <= 36 },
}

// ─── Confetti Particles ──────────────────────────────────────────
function ConfettiParticles({ active }) {
  const particles = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 1.5 + Math.random() * 2,
      size: 4 + Math.random() * 8,
      color: ['#FFD700','#FF6B6B','#4ECDC4','#45B7D1','#F9CA24','#F0932B','#6C5CE7','#A29BFE'][i % 8],
      rotation: Math.random() * 360,
      drift: -30 + Math.random() * 60,
    })), []
  )

  return (
    <AnimatePresence>
      {active && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0, scale: 1 }}
              animate={{
                y: '110vh',
                x: `${p.x + p.drift}vw`,
                opacity: [1, 1, 0.5, 0],
                rotate: p.rotation + 720,
                scale: [1, 1.2, 0.8, 0.3],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
              className="absolute"
              style={{
                width: p.size,
                height: p.size,
                background: p.color,
                borderRadius: i => [0, 2, 4, 6, 8][p.id % 5] + 'px',
                left: 0,
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}

// ─── Win Overlay ─────────────────────────────────────────────────
function WinOverlay({ amount, number, visible }) {
  const c = numColor(number)
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: [0, 1.2, 1], rotate: [0, 5, 0] }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: 'backOut' }}
            className="relative"
          >
            {/* Glow rings */}
            <motion.div
              animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
              transition={{ duration: 1.5, repeat: 2 }}
              className="absolute inset-0 rounded-full border-2 border-amber-400/50"
            />
            <motion.div
              animate={{ scale: [1, 2], opacity: [0.3, 0] }}
              transition={{ duration: 1.2, repeat: 2, delay: 0.2 }}
              className="absolute inset-0 rounded-full border-2 border-amber-400/30"
            />

            <div className="relative px-12 py-8 rounded-3xl bg-gradient-to-br from-amber-900/90 via-yellow-900/80 to-amber-950/90 border-2 border-amber-400/40 backdrop-blur-xl shadow-[0_0_80px_rgba(255,215,0,0.3)] text-center">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.8, repeat: Infinity, repeatType: 'mirror' }}
              >
                <p className="text-6xl mb-3">🎉</p>
              </motion.div>
              <p className="text-amber-300/70 text-sm font-bold uppercase tracking-widest mb-1">Выигрыш!</p>
              <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300">
                +{amount.toLocaleString()}
              </p>
              <p className="text-amber-400/50 text-sm mt-1 font-bold">E-баллов</p>
              <div className={cn(
                'inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full border',
                c === 'red' && 'bg-red-600/30 border-red-500/40 text-red-300',
                c === 'green' && 'bg-emerald-600/30 border-emerald-500/40 text-emerald-300',
                c === 'black' && 'bg-gray-600/30 border-gray-400/40 text-gray-200',
              )}>
                <span className="text-sm font-black">Выпало: {number}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Loss Overlay ────────────────────────────────────────────────
function LossOverlay({ number, visible }) {
  const c = numColor(number)
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.05, 1], opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'backOut' }}
            className="relative"
          >
            <div className="px-10 py-7 rounded-3xl bg-gradient-to-br from-red-950/90 via-red-900/80 to-red-950/90 border-2 border-red-500/30 backdrop-blur-xl shadow-[0_0_60px_rgba(220,38,38,0.2)] text-center">
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <p className="text-5xl mb-2">💔</p>
              </motion.div>
              <p className="text-red-400/70 text-sm font-bold uppercase tracking-widest mb-1">Не повезло</p>
              <p className="text-2xl font-black text-red-300">Попробуй ещё раз</p>
              <div className={cn(
                'inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full border',
                c === 'red' && 'bg-red-600/30 border-red-500/40 text-red-300',
                c === 'green' && 'bg-emerald-600/30 border-emerald-500/40 text-emerald-300',
                c === 'black' && 'bg-gray-600/30 border-gray-400/40 text-gray-200',
              )}>
                <span className="text-sm font-black">Выпало: {number}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Physics Wheel ───────────────────────────────────────────────
function RouletteWheel({ result, spinning, history }) {
  const canvasRef = useRef(null)
  const angleRef = useRef(0)
  const rafRef = useRef(null)
  const ballAngleRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const size = canvas.width
    const cx = size / 2, cy = size / 2
    const outerR = size / 2 - 12
    const innerR = outerR * 0.82
    const rimR = size / 2 - 3

    function draw(rot, ballAngle = null, ballR = null) {
      ctx.clearRect(0, 0, size, size)
      ctx.save()
      ctx.translate(cx, cy)

      // ─── Outer gold rim ───
      ctx.beginPath()
      ctx.arc(0, 0, rimR, 0, Math.PI * 2)
      ctx.strokeStyle = '#B8860B'
      ctx.lineWidth = 4
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(0, 0, rimR - 2, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,215,0,0.15)'
      ctx.lineWidth = 1
      ctx.stroke()

      // ─── Rotating segments ───
      ctx.save()
      ctx.rotate(rot * Math.PI / 180)

      for (let i = 0; i < N; i++) {
        const startA = i * SEG * Math.PI / 180
        const endA = (i + 1) * SEG * Math.PI / 180
        const num = WHEEL[i]

        // Segment fill
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.arc(0, 0, outerR, startA, endA)
        ctx.closePath()
        const c = numColor(num)
        if (c === 'red') {
          const grad = ctx.createRadialGradient(0, 0, innerR * 0.3, 0, 0, outerR)
          grad.addColorStop(0, '#991B1B')
          grad.addColorStop(1, '#DC2626')
          ctx.fillStyle = grad
        } else if (c === 'green') {
          const grad = ctx.createRadialGradient(0, 0, innerR * 0.3, 0, 0, outerR)
          grad.addColorStop(0, '#065F46')
          grad.addColorStop(1, '#059669')
          ctx.fillStyle = grad
        } else {
          const grad = ctx.createRadialGradient(0, 0, innerR * 0.3, 0, 0, outerR)
          grad.addColorStop(0, '#111827')
          grad.addColorStop(1, '#1F2937')
          ctx.fillStyle = grad
        }
        ctx.fill()

        // Segment border
        ctx.strokeStyle = 'rgba(255,215,0,0.12)'
        ctx.lineWidth = 0.8
        ctx.stroke()

        // Number text
        ctx.save()
        const midA = (startA + endA) / 2
        ctx.rotate(midA)
        ctx.translate(outerR * 0.88, 0)
        ctx.rotate(Math.PI / 2)
        ctx.fillStyle = '#fff'
        ctx.font = `bold ${Math.max(9, size / 36)}px "Inter", "SF Pro", sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.shadowColor = 'rgba(0,0,0,0.5)'
        ctx.shadowBlur = 3
        ctx.fillText(num, 0, 0)
        ctx.shadowBlur = 0
        ctx.restore()
      }

      // Inner decorative ring
      ctx.beginPath()
      ctx.arc(0, 0, innerR, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,215,0,0.2)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Diamond markers on inner ring
      for (let i = 0; i < N; i++) {
        const a = i * SEG * Math.PI / 180
        ctx.save()
        ctx.rotate(a)
        ctx.translate(innerR, 0)
        ctx.rotate(Math.PI / 4)
        ctx.fillStyle = 'rgba(255,215,0,0.15)'
        ctx.fillRect(-1.5, -1.5, 3, 3)
        ctx.restore()
      }

      ctx.restore() // end rotate

      // ─── Center hub ───
      const hubGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, innerR * 0.35)
      hubGrad.addColorStop(0, '#1a1a2e')
      hubGrad.addColorStop(0.7, '#0a0e1a')
      hubGrad.addColorStop(1, '#050810')
      ctx.beginPath()
      ctx.arc(0, 0, innerR * 0.35, 0, Math.PI * 2)
      ctx.fillStyle = hubGrad
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,215,0,0.25)'
      ctx.lineWidth = 2
      ctx.stroke()

      // Hub inner ring
      ctx.beginPath()
      ctx.arc(0, 0, innerR * 0.22, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,215,0,0.12)'
      ctx.lineWidth = 1
      ctx.stroke()

      // Hub cross decoration
      for (let i = 0; i < 8; i++) {
        const a = (i * 45) * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * innerR * 0.1, Math.sin(a) * innerR * 0.1)
        ctx.lineTo(Math.cos(a) * innerR * 0.3, Math.sin(a) * innerR * 0.3)
        ctx.strokeStyle = 'rgba(255,215,0,0.06)'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      ctx.restore()

      // ─── Ball ───
      if (ballAngle !== null && ballR !== null) {
        const bx = cx + Math.cos(ballAngle * Math.PI / 180) * ballR
        const by = cy + Math.sin(ballAngle * Math.PI / 180) * ballR
        // Ball shadow
        ctx.beginPath()
        ctx.arc(bx + 2, by + 2, 6, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(0,0,0,0.3)'
        ctx.fill()
        // Ball body
        const ballGrad = ctx.createRadialGradient(bx - 2, by - 2, 0, bx, by, 7)
        ballGrad.addColorStop(0, '#ffffff')
        ballGrad.addColorStop(0.5, '#e5e5e5')
        ballGrad.addColorStop(1, '#aaaaaa')
        ctx.beginPath()
        ctx.arc(bx, by, 6, 0, Math.PI * 2)
        ctx.fillStyle = ballGrad
        ctx.fill()
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'
        ctx.lineWidth = 0.5
        ctx.stroke()
        // Ball shine
        ctx.beginPath()
        ctx.arc(bx - 2, by - 2, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.7)'
        ctx.fill()
      }

      // ─── Fixed pointer (top) ───
      ctx.save()
      ctx.translate(cx, 8)
      ctx.beginPath()
      ctx.moveTo(0, 16)
      ctx.lineTo(-10, -2)
      ctx.lineTo(10, -2)
      ctx.closePath()
      const ptrGrad = ctx.createLinearGradient(0, -2, 0, 16)
      ptrGrad.addColorStop(0, '#FFD700')
      ptrGrad.addColorStop(1, '#B8860B')
      ctx.fillStyle = ptrGrad
      ctx.shadowColor = 'rgba(255,215,0,0.6)'
      ctx.shadowBlur = 15
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#8B6914'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()
    }

    if (spinning && result !== null) {
      const targetIdx = WHEEL.indexOf(result)
      const targetAngle = -(targetIdx * SEG + SEG / 2)
      const totalSpin = 360 * (7 + Math.random() * 5) + ((targetAngle % 360) + 360) % 360

      const startAngle = angleRef.current
      const endAngle = startAngle + totalSpin
      const duration = 6000 + Math.random() * 1500
      const startTime = performance.now()

      // Ball params
      const ballStartAngle = Math.random() * 360
      const ballTotalSpin = -360 * (10 + Math.random() * 6) // opposite direction
      const ballTrackR = outerR - 14 // outer track
      const ballFinalR = outerR * 0.88 // settles into pocket
      const ballSettleTime = 0.65 // fraction of duration when ball settles

      let lastBallAngle = ballStartAngle

      const animate = (now) => {
        const elapsed = now - startTime
        const t = Math.min(elapsed / duration, 1)
        // Custom easing: fast start, gradual deceleration with slight bounce
        const eased = t < 0.85
          ? 1 - Math.pow(1 - t / 0.85, 2.5) * 0.85
          : 0.85 + (1 - Math.pow(1 - (t - 0.85) / 0.15, 2)) * 0.15
        const current = startAngle + (endAngle - startAngle) * eased
        angleRef.current = current

        // Ball animation
        const ballT = Math.min(elapsed / (duration * 0.9), 1)
        const ballEased = 1 - Math.pow(1 - ballT, 2)
        const currentBallAngle = ballStartAngle + ballTotalSpin * ballEased
        lastBallAngle = currentBallAngle

        // Ball radius: starts outer, settles inner
        let currentBallR
        if (t < ballSettleTime) {
          currentBallR = ballTrackR - (t / ballSettleTime) * (ballTrackR - ballFinalR) * 0.3
        } else {
          const settleT = (t - ballSettleTime) / (1 - ballSettleTime)
          currentBallR = ballFinalR + (ballTrackR * 0.08) * Math.sin(settleT * Math.PI * 4) * (1 - settleT)
        }

        draw(current, currentBallAngle, currentBallR)

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animate)
        } else {
          // Final: ball at winning pocket
          angleRef.current = endAngle
          draw(endAngle, null, null)
        }
      }
      rafRef.current = requestAnimationFrame(animate)
    } else if (!spinning) {
      draw(angleRef.current)
    }

    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [spinning, result])

  // Last 10 numbers history strip
  const lastNumbers = history
    .filter(h => h.game === 'roulette')
    .slice(0, 15)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Glow behind wheel */}
        <div className="absolute inset-0 -m-8 rounded-full bg-gradient-radial from-amber-500/5 via-transparent to-transparent" />
        <canvas
          ref={canvasRef}
          width={340}
          height={340}
          className="relative z-10 drop-shadow-[0_0_30px_rgba(255,215,0,0.08)]"
        />

        {/* Center result display */}
        {result !== null && !spinning && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          >
            <div className={cn(
              'w-14 h-14 rounded-full flex items-center justify-center border-2 shadow-xl',
              numColor(result) === 'red' && 'bg-red-600 border-red-400 shadow-red-500/30',
              numColor(result) === 'green' && 'bg-emerald-600 border-emerald-400 shadow-emerald-500/30',
              numColor(result) === 'black' && 'bg-gray-800 border-gray-500 shadow-gray-500/20',
            )}>
              <span className="text-white text-xl font-black">{result}</span>
            </div>
          </motion.div>
        )}

        {/* Spinning pulse ring */}
        {spinning && (
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-2 border-amber-400/20 z-0"
          />
        )}
      </div>

      {/* Last numbers strip */}
      {lastNumbers.length > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] text-text-tertiary uppercase tracking-wider mr-1">История:</span>
          <div className="flex gap-1">
            {lastNumbers.map((h, i) => {
              const n = h.number ?? 0
              const c = numColor(n)
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border',
                    c === 'red' && 'bg-red-600/20 text-red-400 border-red-500/30',
                    c === 'green' && 'bg-emerald-600/20 text-emerald-400 border-emerald-500/30',
                    c === 'black' && 'bg-gray-600/20 text-gray-300 border-gray-500/30',
                  )}
                >
                  {n}
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Number Board ────────────────────────────────────────────────
function NumberBoard({ onPick, disabled, placedBets }) {
  return (
    <div className="space-y-1">
      {/* Zero */}
      <button onClick={() => !disabled && onPick(0)} disabled={disabled}
        className={cn(
          'w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border relative overflow-hidden group',
          placedBets['n_0']
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]'
            : 'bg-emerald-900/10 text-emerald-500/60 border-white/[0.04] hover:border-emerald-400/20 hover:bg-emerald-900/20',
        )}>
        {placedBets['n_0'] && (
          <motion.div
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/10 to-transparent"
          />
        )}
        <span className="relative z-10">0</span>
        <span className="text-[9px] opacity-40 ml-1 relative z-10">x36</span>
        {placedBets['n_0'] && <span className="absolute top-1 right-2 text-[8px] text-emerald-400 font-bold">{placedBets['n_0']}E</span>}
      </button>

      {/* 1-36 grid */}
      <div className="grid grid-cols-6 gap-[3px]">
        {/* Row 1: 1-6, Row 2: 7-12, Row 3: 13-18, etc - actually standard layout */}
        {[3,6,9,12,15,18,21,24,27,30,33,36].flatMap(col => {
          const nums = [col-2, col-1, col]
          return nums.map(n => {
            const c = numColor(n)
            const betKey = `n_${n}`
            const hasBet = !!placedBets[betKey]
            return (
              <button key={n} onClick={() => !disabled && onPick(n)} disabled={disabled}
                className={cn(
                  'relative py-2.5 rounded-lg text-xs font-bold transition-all duration-200 border overflow-hidden group',
                  hasBet ? 'scale-[1.03] z-10' : 'hover:scale-[1.03]',
                  c === 'red' && (hasBet
                    ? 'bg-red-600/25 text-red-300 border-red-400/40 shadow-[inset_0_0_15px_rgba(220,38,38,0.15)]'
                    : 'bg-red-900/10 text-red-400/60 border-white/[0.04] hover:border-red-400/20'),
                  c === 'black' && (hasBet
                    ? 'bg-gray-500/20 text-gray-200 border-gray-400/40 shadow-[inset_0_0_15px_rgba(107,114,128,0.15)]'
                    : 'bg-gray-800/15 text-gray-400/50 border-white/[0.04] hover:border-gray-400/20'),
                )}
              >
                {hasBet && (
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent"
                  />
                )}
                <span className="relative z-10">{n}</span>
                {hasBet && <span className="absolute top-0.5 right-1 text-[7px] text-amber-400 font-bold">{placedBets[betKey]}E</span>}
              </button>
            )
          })
        })}
      </div>

      {/* Column bets */}
      <div className="grid grid-cols-3 gap-[3px]">
        {[{ label: '2:1 (1-34)', key: 'col1', x: 3 }, { label: '2:1 (2-35)', key: 'col2', x: 3 }, { label: '2:1 (3-36)', key: 'col3', x: 3 }].map(col => (
          <div key={col.key} className="text-[9px] text-text-tertiary/30 text-center py-1 opacity-0">
            {col.label}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Chip Component ──────────────────────────────────────────────
function Chip({ value, selected, onClick, disabled }) {
  const colors = {
    5: 'from-red-500 to-red-700',
    10: 'from-blue-500 to-blue-700',
    25: 'from-green-500 to-green-700',
    50: 'from-purple-500 to-purple-700',
    100: 'from-amber-400 to-amber-600',
    250: 'from-rose-400 to-rose-600',
  }

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'relative w-12 h-12 rounded-full font-black text-xs flex items-center justify-center transition-all duration-200 disabled:opacity-30',
        selected
          ? `bg-gradient-to-b ${colors[value]} text-white shadow-lg ring-2 ring-white/30 z-10 -translate-y-1`
          : `bg-gradient-to-b ${colors[value]}/50 text-white/70 border border-white/10`,
      )}
    >
      {/* Chip edge pattern */}
      <div className="absolute inset-[3px] rounded-full border border-dashed border-white/20" />
      <span className="relative z-10 drop-shadow-md">{value}</span>
    </motion.button>
  )
}

// ─── Roulette Game ───────────────────────────────────────────────
export function Roulette() {
  const { balance, addBalance, canAfford, history } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [bets, setBets] = useState({})
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [lastWin, setLastWin] = useState(null)
  const [showWin, setShowWin] = useState(false)
  const [showLoss, setShowLoss] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const BET_OPTS = [5, 10, 25, 50, 100, 250]

  const placeBet = useCallback((type) => {
    if (spinning || !canAfford(bet)) return
    addBalance(-bet)
    setBets(p => ({ ...p, [type]: (p[type] || 0) + bet }))
  }, [bet, spinning, canAfford, addBalance])

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0)

  const spin = useCallback(() => {
    if (spinning || totalBet === 0) return
    setSpinning(true)
    setLastWin(null)
    setShowWin(false)
    setShowLoss(false)
    const num = Math.floor(Math.random() * 37)
    setResult(num)

    setTimeout(() => {
      setSpinning(false)
      let w = 0
      for (const [type, amount] of Object.entries(bets)) {
        if (type.startsWith('n_')) {
          if (parseInt(type.slice(2)) === num) w += amount * 36
        } else if (BETS[type]?.fn(num)) {
          w += amount * BETS[type].x
        }
      }
      if (w > 0) addBalance(w)
      setLastWin({ amount: w, number: num })
      setBets({})

      // Show overlays
      if (w > 0) {
        setShowWin(true)
        if (w >= totalBet * 5) setShowConfetti(true)
        setTimeout(() => { setShowWin(false); setShowConfetti(false) }, 3000)
      } else {
        setShowLoss(true)
        setTimeout(() => setShowLoss(false), 2500)
      }
    }, 7500)
  }, [spinning, bets, totalBet, addBalance])

  const clear = () => {
    if (spinning) return
    const refund = Object.values(bets).reduce((a, b) => a + b, 0)
    if (refund > 0) addBalance(refund)
    setBets({})
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <ConfettiParticles active={showConfetti} />
      <WinOverlay amount={lastWin?.amount ?? 0} number={lastWin?.number ?? 0} visible={showWin} />
      <LossOverlay number={lastWin?.number ?? 0} visible={showLoss} />

      <RouletteWheel result={result} spinning={spinning} history={[]} />

      {/* Table */}
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/[0.08] bg-gradient-to-b from-[#0d1225] via-[#0b1020] to-[#080c18] p-5 shadow-[0_0_80px_rgba(255,215,0,0.03)] relative overflow-hidden">
        {/* Felt texture overlay */}
        <div className="absolute inset-0 opacity-[0.015]" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,215,0,0.3) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
        <div className="relative z-10">

          {/* Chip size selector */}
          <div className="text-center mb-4">
            <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary mb-2 font-bold">Выбери фишку</p>
            <div className="flex justify-center gap-2">
              {BET_OPTS.map(b => (
                <Chip key={b} value={b} selected={bet === b} onClick={() => !spinning && setBet(b)} disabled={spinning} />
              ))}
            </div>
          </div>

          {/* Outside bets */}
          <div className="grid grid-cols-3 gap-1.5 mb-3">
            {Object.entries(BETS).map(([key, info]) => (
              <motion.button
                key={key}
                onClick={() => placeBet(key)}
                disabled={spinning || !canAfford(bet)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'relative py-2.5 rounded-xl text-[11px] font-bold transition-all duration-200 border overflow-hidden',
                  bets[key]
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[inset_0_0_20px_rgba(245,158,11,0.08)]'
                    : 'bg-white/[0.03] text-text-secondary border-white/[0.05] hover:border-amber-400/20 hover:bg-white/[0.05]',
                  !canAfford(bet) && 'opacity-25',
                )}
              >
                {bets[key] && (
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent"
                  />
                )}
                <span className="relative z-10">
                  {info.icon} {info.label}
                </span>
                <span className="relative z-10 text-[9px] opacity-40 ml-0.5">x{info.x}</span>
                {bets[key] && <span className="block text-[9px] text-amber-400/70 mt-0.5 relative z-10">{bets[key]}E</span>}
              </motion.button>
            ))}
          </div>

          {/* Number board */}
          <NumberBoard onPick={n => placeBet(`n_${n}`)} disabled={spinning || !canAfford(bet)} placedBets={bets} />

          {/* Actions */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/[0.05]">
            <div>
              <p className="text-[8px] uppercase tracking-[0.15em] text-text-tertiary font-bold">На столе</p>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-amber-400 tabular-nums">{totalBet}</span>
                <span className="text-sm text-amber-400/40 font-bold">E</span>
              </div>
            </div>
            <div className="flex gap-2.5">
              <motion.button
                onClick={clear}
                disabled={spinning || totalBet === 0}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="px-4 py-3 rounded-xl text-xs font-bold bg-white/[0.03] border border-white/[0.06] text-text-tertiary hover:text-white hover:border-white/[0.12] transition-all disabled:opacity-25 disabled:hover:text-text-tertiary"
              >
                ✕ Очистить
              </motion.button>
              <motion.button
                onClick={spin}
                disabled={spinning || totalBet === 0}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  'relative px-8 py-3 rounded-xl text-sm font-black tracking-wider transition-all overflow-hidden',
                  spinning || totalBet === 0
                    ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed'
                    : 'text-black shadow-[0_4px_30px_rgba(255,215,0,0.25)] hover:shadow-[0_4px_40px_rgba(255,215,0,0.35)]',
                )}
              >
                {!spinning && totalBet > 0 && (
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                )}
                <span className="relative z-10 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 bg-clip-text"
                  style={{ WebkitTextFillColor: spinning || totalBet === 0 ? undefined : 'transparent' }}
                >
                  {spinning ? '⏳ КРУТИТСЯ...' : '🎡 КРУТИТЬ'}
                </span>
                {!spinning && totalBet > 0 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 -z-10 rounded-xl" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
