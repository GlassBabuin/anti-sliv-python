import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎', '7️⃣']
const WEIGHTS = [22, 20, 18, 14, 10, 8, 5, 3]
const WSUM = WEIGHTS.reduce((a, b) => a + b, 0)
const STRIP = 50
const CELL = 90 // px

const PAY = {
  '7️⃣': { x3: 77, x2: 10 }, '💎': { x3: 44, x2: 8 }, '⭐': { x3: 22, x2: 5 },
  '🔔': { x3: 14, x2: 4 }, '🍇': { x3: 10, x2: 3 }, '🍊': { x3: 7, x2: 2 },
  '🍋': { x3: 4, x2: 1.5 }, '🍒': { x3: 3, x2: 1.5 },
}

function wPick() { let r = Math.random() * WSUM; for (let i = 0; i < SYMBOLS.length; i++) { r -= WEIGHTS[i]; if (r <= 0) return SYMBOLS[i]; } return SYMBOLS[0] }
function makeStrip() { return Array.from({ length: STRIP }, wPick) }

function evalResult(syms, bet) {
  const s = syms.join('')
  if (syms[0] === syms[1] && syms[1] === syms[2]) {
    const p = PAY[syms[0]]
    return { win: Math.floor(bet * p.x3), label: 'ДЖЕКПОТ!', syms }
  }
  if (syms[0] === syms[1] || syms[1] === syms[2] || syms[0] === syms[2]) {
    const m = syms[0] === syms[1] ? syms[0] : syms[1] === syms[2] ? syms[1] : syms[0]
    return { win: Math.floor(bet * PAY[m].x2), label: 'ПАРА!', syms }
  }
  return null
}

// ─── Reel with Physics ───────────────────────────────────────────
function Reel({ strip, targetIdx, spinning, delay }) {
  const [y, setY] = useState(0)
  const [settled, setSettled] = useState(false)
  const raf = useRef(null)
  const snapY = -(targetIdx * CELL) + CELL // +CELL to center target in the middle row

  useEffect(() => {
    if (!spinning) { setY(snapY); setSettled(true); return }
    setSettled(false)

    // Phase 1: fast scroll for `delay` ms
    const t1 = setTimeout(() => {
      let velocity = 25 + Math.random() * 10
      let pos = y
      const startDecel = performance.now() + 1200 + Math.random() * 400
      const maxDecel = 2000

      const tick = (now) => {
        if (now > startDecel) {
          const dt = now - startDecel
          const p = Math.min(dt / maxDecel, 1)
          velocity = velocity * (1 - p * p * p) // cubic decel
        }
        pos -= velocity
        // Wrap
        if (pos < -(strip.length * CELL)) pos += strip.length * CELL
        setY(pos)

        if (velocity < 0.3) {
          // Snap to target with spring
          setY(snapY)
          setSettled(true)
          return
        }
        raf.current = requestAnimationFrame(tick)
      }
      raf.current = requestAnimationFrame(tick)
    }, delay)

    return () => { clearTimeout(t1); if (raf.current) cancelAnimationFrame(raf.current) }
  }, [spinning, targetIdx, delay])

  const display = [...strip, ...strip, ...strip]

  return (
    <div className="relative w-[94px] h-[270px] rounded-2xl overflow-hidden bg-[#060912] border border-amber-500/10 shadow-[inset_0_2px_30px_rgba(0,0,0,0.7)]">
      {/* Top vignette */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#060912] via-[#060912]/60 to-transparent z-10 pointer-events-none" />
      {/* Bottom vignette */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060912] via-[#060912]/60 to-transparent z-10 pointer-events-none" />
      {/* Payline glow */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[90px] z-10 pointer-events-none border-y border-amber-400/25 bg-amber-400/[0.02]" />
      {/* Left/right glow dots */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400/60 z-20" />
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400/60 z-20" />

      <div
        style={{ transform: `translateY(${settled ? snapY : y}px)`, transition: settled ? 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)' : 'none' }}
        className="absolute left-0 right-0"
      >
        {display.map((sym, i) => (
          <div key={i} className="w-full flex items-center justify-center select-none" style={{ height: CELL }}>
            <span
              className="text-[42px]"
              style={{
                filter: settled && (i % strip.length) === targetIdx
                  ? 'drop-shadow(0 0 16px rgba(255,215,0,0.5)) brightness(1.15)'
                  : 'brightness(0.75)',
                transition: 'filter 0.3s',
              }}
            >{sym}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Win Confetti ────────────────────────────────────────────────
function WinBurst({ show }) {
  if (!show) return null
  const colors = ['#FFD700', '#FBBF24', '#F59E0B', '#D97706', '#ffffff']
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-30">
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2
        const dist = 80 + Math.random() * 120
        const dx = Math.cos(angle) * dist
        const dy = Math.sin(angle) * dist
        return (
          <motion.div
            key={i}
            initial={{ x: '50%', y: '50%', scale: 0, opacity: 1 }}
            animate={{ x: `calc(50% + ${dx}px)`, y: `calc(50% + ${dy}px)`, scale: [0, 1.5, 0], opacity: [1, 1, 0], rotate: Math.random() * 720 }}
            transition={{ duration: 0.8 + Math.random() * 0.5, ease: 'easeOut' }}
            className="absolute w-2 h-2 rounded-sm"
            style={{ backgroundColor: colors[i % colors.length] }}
          />
        )
      })}
    </div>
  )
}

// ─── Slot Machine ────────────────────────────────────────────────
export function SlotMachine() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [spinning, setSpinning] = useState(false)
  const [strips] = useState(() => [makeStrip(), makeStrip(), makeStrip()])
  const [targets, setTargets] = useState([0, 8, 16])
  const [win, setWin] = useState(null)
  const [showWin, setShowWin] = useState(false)
  const [burst, setBurst] = useState(false)
  const BETS = [5, 10, 25, 50, 100, 250, 500]

  const spin = useCallback(() => {
    if (spinning || !canAfford(bet)) return
    addBalance(-bet)
    setSpinning(true)
    setShowWin(false); setWin(null); setBurst(false)

    const t = strips.map(s => Math.floor(Math.random() * s.length))
    setTargets(t)
    const results = t.map((idx, i) => strips[i][idx])

    setTimeout(() => {
      setSpinning(false)
      const w = evalResult(results, bet)
      if (w) {
        setTimeout(() => { addBalance(w.win); setWin(w); setShowWin(true); setBurst(true) }, 350)
        setTimeout(() => setBurst(false), 2000)
      }
    }, 3200)
  }, [spinning, bet, strips, addBalance, canAfford])

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-full max-w-[440px]">
        {/* Outer ambient */}
        <div className="absolute -inset-6 bg-gradient-to-b from-amber-500/[0.04] via-transparent to-amber-500/[0.04] rounded-[2.5rem] blur-2xl pointer-events-none" />

        <div className="relative rounded-3xl border border-amber-500/[0.08] bg-gradient-to-b from-[#0f1428] via-[#0a0e1c] to-[#070a14] shadow-[0_0_80px_rgba(255,215,0,0.04)] overflow-hidden">
          {/* Top chrome strip */}
          <div className="h-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
          {/* Decorative bolts */}
          {['tl-4 left-4', 'tr-4 right-4', 'bl-4 left-4', 'br-4 right-4'].map((pos, i) => (
            <div key={i} className={`absolute ${pos.replace('tl', 'top').replace('tr', 'top').replace('bl', 'bottom').replace('br', 'bottom')} w-3 h-3 rounded-full bg-gradient-to-br from-amber-700/20 to-amber-900/10 border border-amber-600/15`} />
          ))}

          <div className="p-5 sm:p-6">
            {/* Title */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-500/[0.06] border border-amber-500/15">
                <span className="text-amber-400/80 text-xs font-black tracking-[0.25em] uppercase">★ Mega Slots ★</span>
              </div>
            </div>

            {/* Reel frame */}
            <div className="relative rounded-2xl bg-[#030610] p-3 border border-amber-500/[0.06] shadow-[inset_0_4px_30px_rgba(0,0,0,0.6)] mb-5">
              <WinBurst show={burst} />
              <div className="flex items-center justify-center gap-2.5">
                {strips.map((strip, i) => (
                  <Reel key={i} strip={strip} targetIdx={targets[i]} spinning={spinning} delay={i * 280} />
                ))}
              </div>
            </div>

            {/* Win display */}
            <AnimatePresence>
              {showWin && win && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.7, y: -10 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="mb-5 py-5 rounded-2xl bg-gradient-to-b from-amber-500/[0.08] to-transparent border border-amber-500/15 text-center relative overflow-hidden"
                >
                  <motion.div
                    initial={{ x: '-100%' }} animate={{ x: '200%' }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/15 to-transparent skew-x-12"
                  />
                  <p className="text-3xl mb-1">{win.syms.join(' ')}</p>
                  <p className="text-lg font-black text-amber-300">{win.label}</p>
                  <motion.p
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.15 }}
                    className="text-4xl font-black text-gold mt-1 tabular-nums"
                  >+{win.win.toLocaleString()} E</motion.p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bet selector */}
            <div className="mb-4">
              <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary text-center mb-2 font-semibold">Ставка</p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {BETS.map(b => (
                  <button key={b} onClick={() => !spinning && setBet(b)}
                    className={cn(
                      'min-w-[44px] px-2.5 py-2 rounded-xl text-xs font-bold transition-all border',
                      bet === b
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[0_0_15px_rgba(255,215,0,0.08)]'
                        : 'bg-white/[0.02] text-text-tertiary border-white/[0.05] hover:border-amber-500/15 hover:text-text-secondary',
                      balance < b && 'opacity-20 !cursor-not-allowed',
                    )}
                  >{b}</button>
                ))}
              </div>
            </div>

            {/* Spin */}
            <motion.button
              onClick={spin} disabled={spinning || !canAfford(bet)} whileTap={{ scale: 0.97 }}
              className={cn(
                'w-full py-4 rounded-2xl text-base font-black tracking-[0.12em] transition-all relative overflow-hidden',
                spinning || !canAfford(bet)
                  ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed'
                  : 'text-black shadow-[0_4px_35px_rgba(255,215,0,0.25)] hover:shadow-[0_4px_50px_rgba(255,215,0,0.4)]',
              )}
              style={!spinning && canAfford(bet) ? { background: 'linear-gradient(135deg, #d97706, #fbbf24, #f59e0b, #fbbf24, #d97706)', backgroundSize: '200% 100%' } : {}}
            >
              {!spinning && canAfford(bet) && (
                <motion.div animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0" style={{ background: 'linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.2) 50%, transparent 70%)', backgroundSize: '200% 100%' }}
                />
              )}
              <span className="relative z-10">
                {spinning ? 'КРУТИТСЯ...' : `▶ КРУТИТЬ — ${bet} E`}
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Paytable */}
      <div className="w-full max-w-[440px] rounded-2xl border border-white/[0.04] bg-white/[0.015] p-4">
        <p className="text-[8px] font-bold text-amber-400/40 uppercase tracking-[0.2em] mb-2.5 text-center">Таблица выплат</p>
        <div className="grid grid-cols-2 gap-1">
          {Object.entries(PAY).map(([sym, p]) => (
            <div key={sym} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/[0.015] border border-white/[0.03]">
              <span className="text-sm tracking-wider">{sym}{sym}{sym}</span>
              <span className="text-amber-400/60 text-xs font-bold tabular-nums">×{p.x3}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
