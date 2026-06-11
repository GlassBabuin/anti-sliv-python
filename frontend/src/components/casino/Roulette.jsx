import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Roulette Config ─────────────────────────────────────────────
const RED = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const WHEEL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
const N = WHEEL.length
const SEG = 360 / N

function numColor(n) { return n === 0 ? 'green' : RED.has(n) ? 'red' : 'black' }

const BETS = {
  red:    { label: '🔴 Красное', x: 2, fn: n => n > 0 && RED.has(n) },
  black:  { label: '⚫ Чёрное', x: 2, fn: n => n > 0 && !RED.has(n) },
  even:   { label: 'Чёт', x: 2, fn: n => n > 0 && n % 2 === 0 },
  odd:    { label: 'Нечёт', x: 2, fn: n => n > 0 && n % 2 !== 0 },
  low:    { label: '1–18', x: 2, fn: n => n >= 1 && n <= 18 },
  high:   { label: '19–36', x: 2, fn: n => n >= 19 && n <= 36 },
  d1:     { label: '1–12', x: 3, fn: n => n >= 1 && n <= 12 },
  d2:     { label: '13–24', x: 3, fn: n => n >= 13 && n <= 24 },
  d3:     { label: '25–36', x: 3, fn: n => n >= 25 && n <= 36 },
}

// ─── Physics Wheel ───────────────────────────────────────────────
function RouletteWheel({ result, spinning }) {
  const canvasRef = useRef(null)
  const angleRef = useRef(0)
  const velRef = useRef(0)
  const rafRef = useRef(null)
  const [finalAngle, setFinalAngle] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const size = canvas.width
    const cx = size / 2, cy = size / 2
    const r = size / 2 - 6

    function draw(rot) {
      ctx.clearRect(0, 0, size, size)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot * Math.PI / 180)

      // Draw segments
      for (let i = 0; i < N; i++) {
        const startA = i * SEG * Math.PI / 180
        const endA = (i + 1) * SEG * Math.PI / 180
        const num = WHEEL[i]
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.arc(0, 0, r, startA, endA)
        ctx.closePath()
        const c = numColor(num)
        ctx.fillStyle = c === 'red' ? '#DC2626' : c === 'green' ? '#16A34A' : '#1a1a2e'
        ctx.fill()
        ctx.strokeStyle = 'rgba(255,215,0,0.15)'
        ctx.lineWidth = 0.5
        ctx.stroke()

        // Number text
        ctx.save()
        const midA = (startA + endA) / 2
        ctx.rotate(midA)
        ctx.translate(r * 0.78, 0)
        ctx.rotate(Math.PI / 2)
        ctx.fillStyle = '#fff'
        ctx.font = `bold ${Math.max(8, size / 38)}px Inter, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(num, 0, 0)
        ctx.restore()
      }

      // Center circle
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2)
      ctx.fillStyle = '#0a0e1a'
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,215,0,0.3)'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.restore()

      // Outer ring
      ctx.beginPath()
      ctx.arc(cx, cy, r + 3, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,215,0,0.25)'
      ctx.lineWidth = 3
      ctx.stroke()

      // Pointer (fixed)
      ctx.beginPath()
      ctx.moveTo(cx, 8)
      ctx.lineTo(cx - 8, 0)
      ctx.lineTo(cx + 8, 0)
      ctx.closePath()
      ctx.fillStyle = '#FFD700'
      ctx.shadowColor = 'rgba(255,215,0,0.5)'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.shadowBlur = 0
    }

    if (spinning && result !== null) {
      const targetIdx = WHEEL.indexOf(result)
      const targetAngle = -(targetIdx * SEG + SEG / 2) // segment under pointer
      const totalSpin = 360 * (6 + Math.random() * 4) + ((targetAngle % 360) + 360) % 360

      const startAngle = angleRef.current
      const endAngle = startAngle + totalSpin
      const duration = 5000 + Math.random() * 1500
      const startTime = performance.now()

      const animate = (now) => {
        const elapsed = now - startTime
        const t = Math.min(elapsed / duration, 1)
        // Cubic ease out for realistic deceleration
        const eased = 1 - Math.pow(1 - t, 3)
        const current = startAngle + (endAngle - startAngle) * eased
        angleRef.current = current
        draw(current)

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animate)
        } else {
          angleRef.current = endAngle
          setFinalAngle(endAngle)
          draw(endAngle)
        }
      }
      rafRef.current = requestAnimationFrame(animate)
    } else if (!spinning) {
      draw(angleRef.current)
    }

    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [spinning, result])

  return (
    <div className="relative mx-auto" style={{ width: 280, height: 300 }}>
      <canvas
        ref={canvasRef}
        width={280}
        height={280}
        className="rounded-full shadow-[0_0_60px_rgba(255,215,0,0.08)]"
      />
      {/* Result bubble */}
      {result !== null && !spinning && (
        <motion.div
          initial={{ scale: 0, y: -20 }}
          animate={{ scale: 1, y: 0 }}
          className="absolute -bottom-2 left-1/2 -translate-x-1/2"
        >
          <div className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-full border-2 shadow-xl font-black text-lg',
            numColor(result) === 'red' && 'bg-red-600/20 border-red-500/40 text-red-300',
            numColor(result) === 'black' && 'bg-gray-600/20 border-gray-400/40 text-gray-200',
            numColor(result) === 'green' && 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300',
          )}>
            {result}
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ─── Number Board ────────────────────────────────────────────────
function NumberBoard({ onPick, disabled, placedBets }) {
  return (
    <div className="grid grid-cols-7 gap-[3px]">
      <button onClick={() => !disabled && onPick(0)} disabled={disabled}
        className={cn(
          'col-span-7 py-2 rounded-lg text-xs font-bold transition-all border',
          placedBets['n_0']
            ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/40'
            : 'bg-emerald-900/15 text-emerald-500/50 border-white/[0.04] hover:border-emerald-400/20',
        )}>0 <span className="text-[9px] opacity-60">x36</span></button>
      {Array.from({ length: 36 }, (_, i) => i + 1).map(n => {
        const c = numColor(n)
        const betKey = `n_${n}`
        return (
          <button key={n} onClick={() => !disabled && onPick(n)} disabled={disabled}
            className={cn(
              'py-[6px] rounded-lg text-[11px] font-bold transition-all border',
              placedBets[betKey]
                ? 'ring-1 ring-amber-400/50 scale-105 z-10'
                : 'hover:scale-105',
              c === 'red' && (placedBets[betKey] ? 'bg-red-600/25 text-red-300 border-red-400/30' : 'bg-red-900/10 text-red-400/50 border-white/[0.04]'),
              c === 'black' && (placedBets[betKey] ? 'bg-gray-500/20 text-gray-200 border-gray-400/30' : 'bg-gray-800/15 text-gray-400/40 border-white/[0.04]'),
            )}
          >{n}</button>
        )
      })}
    </div>
  )
}

// ─── Roulette Game ───────────────────────────────────────────────
export function Roulette() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [bets, setBets] = useState({})
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [lastWin, setLastWin] = useState(null)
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
    }, 6500)
  }, [spinning, bets, totalBet, addBalance])

  const clear = () => {
    if (spinning) return
    const refund = Object.values(bets).reduce((a, b) => a + b, 0)
    if (refund > 0) addBalance(refund)
    setBets({})
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <RouletteWheel result={result} spinning={spinning} />

      {/* Win banner */}
      <AnimatePresence>
        {lastWin && !spinning && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              'px-6 py-3 rounded-2xl border text-center',
              lastWin.amount > 0
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/8 border-red-500/20',
            )}
          >
            {lastWin.amount > 0 && (
              <p className="text-2xl font-black text-emerald-400">+{lastWin.amount.toLocaleString()} E</p>
            )}
            {lastWin.amount === 0 && (
              <p className="text-sm text-red-400/70">Не повезло...</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/10 bg-gradient-to-b from-[#0d1225] to-[#080c18] p-5 shadow-[0_0_60px_rgba(255,215,0,0.04)]">

        {/* Chip size */}
        <p className="text-[9px] uppercase tracking-[0.15em] text-text-tertiary text-center mb-2">Фишка</p>
        <div className="flex justify-center gap-1.5 mb-4">
          {BET_OPTS.map(b => (
            <button key={b} onClick={() => !spinning && setBet(b)}
              className={cn(
                'w-10 h-10 rounded-full text-xs font-black border-2 transition-all flex items-center justify-center',
                bet === b
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-[0_0_12px_rgba(255,215,0,0.15)]'
                  : 'bg-white/[0.04] text-text-tertiary border-white/[0.08] hover:border-amber-400/20',
              )}
            >{b}</button>
          ))}
        </div>

        {/* Outside bets */}
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          {Object.entries(BETS).map(([key, info]) => (
            <button key={key} onClick={() => placeBet(key)}
              disabled={spinning || !canAfford(bet)}
              className={cn(
                'py-2 rounded-xl text-[11px] font-bold transition-all border',
                bets[key]
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-white/[0.03] text-text-tertiary border-white/[0.06] hover:border-amber-400/20',
                !canAfford(bet) && 'opacity-25',
              )}
            >
              {info.label} <span className="text-[9px] opacity-50">x{info.x}</span>
              {bets[key] && <span className="block text-[9px] text-amber-400/60">{bets[key]}E</span>}
            </button>
          ))}
        </div>

        {/* Number board */}
        <NumberBoard onPick={n => placeBet(`n_${n}`)} disabled={spinning || !canAfford(bet)} placedBets={bets} />

        {/* Actions */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.06]">
          <div>
            <p className="text-[9px] text-text-tertiary">На столе</p>
            <p className="text-lg font-black text-amber-400">{totalBet} E</p>
          </div>
          <div className="flex gap-2">
            <button onClick={clear} disabled={spinning || totalBet === 0}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-white/[0.03] border border-white/[0.06] text-text-tertiary hover:text-white transition-all disabled:opacity-25">
              Очистить
            </button>
            <motion.button onClick={spin} disabled={spinning || totalBet === 0} whileTap={{ scale: 0.97 }}
              className={cn(
                'px-6 py-2.5 rounded-xl text-sm font-black tracking-wider transition-all',
                spinning || totalBet === 0
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black shadow-[0_4px_20px_rgba(255,215,0,0.2)]',
              )}>
              {spinning ? 'КРУТИТСЯ...' : 'КРУТИТЬ'}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
