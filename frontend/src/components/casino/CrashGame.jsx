import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Crash Config ────────────────────────────────────────────────
// Provably fair: generate crash point with house edge ~1%
function generateCrashPoint() {
  const r = Math.random()
  if (r < 0.01) return 1.00 // instant crash 1% of the time
  return Math.max(1.00, parseFloat((0.99 / (1 - r)).toFixed(2)))
}

// ─── Particle System ─────────────────────────────────────────────
function Particles({ active, color = '#f59e0b' }) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (!active) { setParticles([]); return }
    const interval = setInterval(() => {
      setParticles(prev => {
        const next = [...prev, {
          id: Date.now() + Math.random(),
          x: 50 + (Math.random() - 0.5) * 20,
          y: 75 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 3,
          vy: -(2 + Math.random() * 4),
          life: 1,
          size: 2 + Math.random() * 4,
          color,
        }]
        // update & remove dead
        return next
          .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, vy: p.vy + 0.1, life: p.life - 0.04 }))
          .filter(p => p.life > 0)
          .slice(-40)
      })
    }, 50)
    return () => clearInterval(interval)
  }, [active, color])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.life,
            filter: `blur(${p.size > 4 ? 1 : 0}px)`,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}40`,
          }}
        />
      ))}
    </div>
  )
}

// ─── Rocket SVG ──────────────────────────────────────────────────
function Rocket({ crashed, size = 80 }) {
  return (
    <motion.div
      animate={crashed ? {
        rotate: [0, -15, 30, -20, 45],
        scale: [1, 1.1, 0.9, 1.05, 0],
        opacity: [1, 1, 1, 0.5, 0],
      } : {}}
      transition={crashed ? { duration: 0.6, ease: 'easeInOut' } : {}}
      style={{ width: size, height: size }}
      className="relative"
    >
      {/* Flame */}
      {!crashed && (
        <motion.div
          animate={{
            scaleY: [1, 1.4, 0.8, 1.3, 1],
            scaleX: [1, 0.8, 1.2, 0.9, 1],
          }}
          transition={{ duration: 0.3, repeat: Infinity }}
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-10"
          style={{
            background: 'radial-gradient(ellipse at top, #fff 0%, #fbbf24 20%, #f97316 50%, #ef4444 80%, transparent 100%)',
            borderRadius: '50%',
            filter: 'blur(2px)',
          }}
        />
      )}
      {/* Explosion flash */}
      {crashed && (
        <motion.div
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-red-500"
        />
      )}
      {/* Rocket body */}
      <svg viewBox="0 0 100 140" fill="none" className="w-full h-full drop-shadow-[0_0_20px_rgba(251,191,36,0.3)]">
        {/* Body */}
        <path d="M50 5 C50 5 75 35 75 80 L75 110 L25 110 L25 80 C25 35 50 5 50 5Z" fill="url(#rbody)" stroke="#d4a017" strokeWidth="1.5"/>
        {/* Window */}
        <circle cx="50" cy="50" r="14" fill="#0f172a" stroke="#fbbf24" strokeWidth="2"/>
        <circle cx="50" cy="50" r="9" fill="#1e3a5f"/>
        <ellipse cx="47" cy="47" rx="4" ry="5" fill="rgba(255,255,255,0.15)"/>
        {/* Fins */}
        <path d="M25 85 L10 115 L25 110Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
        <path d="M75 85 L90 115 L75 110Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
        {/* Nose tip */}
        <path d="M50 5 C50 5 42 15 40 25 L60 25 C58 15 50 5 50 5Z" fill="#ef4444"/>
        {/* Stripe */}
        <rect x="25" y="90" width="50" height="6" rx="1" fill="#fbbf24" opacity="0.5"/>
        <defs>
          <linearGradient id="rbody" x1="25" y1="5" x2="75" y2="110">
            <stop offset="0%" stopColor="#f8fafc"/>
            <stop offset="50%" stopColor="#e2e8f0"/>
            <stop offset="100%" stopColor="#cbd5e1"/>
          </linearGradient>
        </defs>
      </svg>
    </motion.div>
  )
}

// ─── Stars Background ────────────────────────────────────────────
function Stars() {
  const stars = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 0.5 + Math.random() * 2,
      delay: Math.random() * 3,
      dur: 2 + Math.random() * 3,
    })), [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity }}
        />
      ))}
    </div>
  )
}

// ─── Crash Game ──────────────────────────────────────────────────
export function CrashGame() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [autoCashout, setAutoCashout] = useState(0) // 0 = manual
  const [phase, setPhase] = useState('waiting') // waiting | flying | crashed | cashed
  const [multiplier, setMultiplier] = useState(1.00)
  const [crashPoint, setCrashPoint] = useState(2.00)
  const [rocketY, setRocketY] = useState(75) // % from bottom
  const [history, setHistory] = useState([])
  const [cashedOut, setCashedOut] = useState(false)
  const [winAmount, setWinAmount] = useState(0)

  const BETS = [5, 10, 25, 50, 100, 250, 500]
  const AUTO_OPTIONS = [0, 1.5, 2, 3, 5, 10, 25, 50, 100]
  const rafRef = useRef(null)
  const startTimeRef = useRef(null)

  // Multiplier to rocket Y position (0% = bottom, 90% = top)
  function multToY(m) {
    // Logarithmic mapping for nice visual
    const normalized = Math.log(m) / Math.log(100) // 1→0, 100→1
    return 80 - normalized * 70 // 80% at 1x, 10% at 100x
  }

  const startRound = useCallback(() => {
    if (phase !== 'waiting' && phase !== 'crashed' && phase !== 'cashed') return
    if (!canAfford(bet)) return

    const cp = generateCrashPoint()
    setCrashPoint(cp)
    addBalance(-bet)
    setPhase('flying')
    setMultiplier(1.00)
    setRocketY(75)
    setCashedOut(false)
    setWinAmount(0)

    const startTime = performance.now()
    startTimeRef.current = startTime

    // Speed curve: starts slow, accelerates
    const tick = (now) => {
      const elapsed = (now - startTime) / 1000 // seconds
      // Multiplier formula: exponential growth, starts at 1.00
      // m(t) = e^(0.07 * t) — gives ~1.07x after 1s, ~2x after 10s, ~7x after 30s
      const currentMult = Math.pow(Math.E, 0.07 * elapsed)

      if (currentMult >= cp) {
        // CRASH!
        setMultiplier(parseFloat(cp.toFixed(2)))
        setRocketY(multToY(cp))
        setPhase('crashed')
        setHistory(prev => [cp, ...prev].slice(0, 15))
        return
      }

      // Auto cashout
      if (autoCashout > 0 && currentMult >= autoCashout && !cashedOut) {
        // Will be handled in phase check below
      }

      setMultiplier(parseFloat(currentMult.toFixed(2)))
      setRocketY(multToY(currentMult))

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [phase, bet, autoCashout, canAfford, addBalance, cashedOut])

  // Auto cashout check
  useEffect(() => {
    if (phase === 'flying' && autoCashout > 0 && multiplier >= autoCashout && !cashedOut) {
      doCashout()
    }
  }, [multiplier, phase, autoCashout, cashedOut])

  // Cleanup
  useEffect(() => {
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  const doCashout = useCallback(() => {
    if (phase !== 'flying' || cashedOut) return
    const win = Math.floor(bet * multiplier)
    addBalance(win)
    setCashedOut(true)
    setWinAmount(win)
    setPhase('cashed')
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [phase, cashedOut, bet, multiplier, addBalance])

  const isFlying = phase === 'flying'
  const isCrashed = phase === 'crashed'
  const isCashed = phase === 'cashed'
  const canStart = phase === 'waiting' || phase === 'crashed' || phase === 'cashed'

  // Color based on multiplier
  const multColor = multiplier < 2 ? 'text-white' : multiplier < 5 ? 'text-amber-400' : multiplier < 10 ? 'text-orange-400' : 'text-red-400'
  const multGlow = multiplier < 2 ? '' : multiplier < 5 ? 'drop-shadow-[0_0_20px_rgba(251,191,36,0.4)]' : 'drop-shadow-[0_0_30px_rgba(249,115,22,0.5)]'

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Game area */}
      <div className="relative w-full max-w-lg h-[420px] rounded-3xl border border-amber-500/10 bg-gradient-to-b from-[#050816] via-[#080c20] to-[#0a0e1a] overflow-hidden shadow-[0_0_60px_rgba(255,215,0,0.04)]">

        {/* Stars */}
        <Stars />

        {/* Grid lines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
          {[20, 40, 60, 80].map(y => (
            <div key={y} className="absolute left-0 right-0 border-t border-white" style={{ top: `${y}%` }} />
          ))}
          {[25, 50, 75].map(x => (
            <div key={x} className="absolute top-0 bottom-0 border-l border-white" style={{ left: `${x}%` }} />
          ))}
        </div>

        {/* Trail */}
        {isFlying && (
          <motion.div
            className="absolute left-1/2 w-[3px] pointer-events-none"
            style={{
              bottom: '10%',
              height: `${80 - rocketY}%`,
              background: 'linear-gradient(to top, rgba(251,191,36,0.6), rgba(251,191,36,0.1), transparent)',
              transform: 'translateX(-50%)',
            }}
          />
        )}

        {/* Particles */}
        <Particles active={isFlying} color={multiplier > 5 ? '#f97316' : '#fbbf24'} />

        {/* Rocket */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 z-10"
          animate={{
            bottom: isFlying || isCashed ? `${rocketY}%` : isCrashed ? `${rocketY}%` : '75%',
          }}
          transition={isFlying ? { duration: 0.05 } : { type: 'spring', stiffness: 300, damping: 25 }}
          style={{ transform: 'translateX(-50%)' }}
        >
          <Rocket crashed={isCrashed} size={70} />
        </motion.div>

        {/* Multiplier display */}
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <motion.div
            key={phase}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            {isCrashed && (
              <>
                <p className="text-red-500 text-sm font-bold mb-1">КРАШ!</p>
                <p className={cn('text-5xl sm:text-6xl font-black tabular-nums', 'text-red-400')}>
                  {crashPoint.toFixed(2)}x
                </p>
              </>
            )}
            {isCashed && (
              <>
                <p className="text-emerald-400 text-sm font-bold mb-1">ВЫВОД!</p>
                <p className={cn('text-5xl sm:text-6xl font-black tabular-nums', 'text-amber-400', multGlow)}>
                  {multiplier.toFixed(2)}x
                </p>
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="text-2xl font-black text-emerald-400 mt-2"
                >
                  +{winAmount.toLocaleString()} E
                </motion.p>
              </>
            )}
            {(isFlying) && (
              <p className={cn('text-5xl sm:text-6xl font-black tabular-nums', multColor, multGlow)}>
                {multiplier.toFixed(2)}x
              </p>
            )}
            {phase === 'waiting' && (
              <div>
                <p className="text-4xl sm:text-5xl font-black text-white/20">1.00x</p>
                <p className="text-xs text-text-tertiary mt-2">Поставь и лети 🚀</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Crash flash overlay */}
        <AnimatePresence>
          {isCrashed && (
            <motion.div
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 bg-red-500/10 pointer-events-none z-30"
            />
          )}
        </AnimatePresence>
      </div>

      {/* History strip */}
      {history.length > 0 && (
        <div className="w-full max-w-lg">
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {history.map((h, i) => (
              <div key={i} className={cn(
                'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border',
                h < 2 ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                h < 5 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
              )}>
                {h.toFixed(2)}x
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls panel */}
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/10 bg-gradient-to-b from-[#0d1225] to-[#080c18] p-5 shadow-[0_0_40px_rgba(255,215,0,0.03)]">

        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Bet */}
          <div>
            <p className="text-[9px] uppercase tracking-[0.15em] text-text-tertiary mb-1.5">Ставка</p>
            <div className="flex flex-wrap gap-1">
              {BETS.slice(0, 5).map(b => (
                <button key={b} onClick={() => canStart && setBet(b)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all',
                    bet === b ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-white/[0.03] text-text-tertiary border-white/[0.06]',
                  )}
                >{b}</button>
              ))}
            </div>
          </div>

          {/* Auto cashout */}
          <div>
            <p className="text-[9px] uppercase tracking-[0.15em] text-text-tertiary mb-1.5">Авто-вывод</p>
            <div className="flex flex-wrap gap-1">
              {AUTO_OPTIONS.slice(0, 5).map(a => (
                <button key={a} onClick={() => canStart && setAutoCashout(a)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all',
                    autoCashout === a ? 'bg-blue-500/15 text-blue-300 border-blue-500/30' : 'bg-white/[0.03] text-text-tertiary border-white/[0.06]',
                  )}
                >{a === 0 ? 'РУЧН' : `${a}x`}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Big buttons */}
        {canStart ? (
          <motion.button
            onClick={startRound}
            disabled={!canAfford(bet)}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all',
              canAfford(bet)
                ? 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black shadow-[0_4px_30px_rgba(255,215,0,0.25)]'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed',
            )}
          >
            🚀 ПОЛЕТЕЛИ — {bet} E
          </motion.button>
        ) : isFlying ? (
          <motion.button
            onClick={doCashout}
            disabled={cashedOut}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all',
              'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white shadow-[0_4px_30px_rgba(16,185,129,0.3)]',
              cashedOut && 'opacity-30 cursor-not-allowed',
            )}
          >
            💰 ВЫВЕСТИ {(bet * multiplier).toFixed(0)} E ({multiplier.toFixed(2)}x)
          </motion.button>
        ) : (
          <motion.button
            onClick={startRound}
            disabled={!canAfford(bet)}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all',
              canAfford(bet)
                ? 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black shadow-[0_4px_30px_rgba(255,215,0,0.25)]'
                : 'bg-gray-800 text-gray-600 cursor-not-allowed',
            )}
          >
            🚀 ИГРАТЬ ЕЩЁ — {bet} E
          </motion.button>
        )}

        {/* Info */}
        <div className="mt-3 flex items-center justify-between text-[10px] text-text-tertiary">
          <span>Баланс: <span className="text-amber-400 font-bold">{balance.toLocaleString()} E</span></span>
          <span>Макс: {history.length > 0 ? Math.max(...history).toFixed(2) : '—'}x</span>
        </div>
      </div>

      {/* Rules */}
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-text-tertiary space-y-0.5">
        <p className="font-bold text-amber-400/50">📖 Crash — правила</p>
        <p>• Множитель растёт с 1.00x — нажми «Вывести» чтобы забрать выигрыш</p>
        <p>• Ракета может крашнуться в любой момент — тогда ставка сгорает</p>
        <p>• Авто-вывод: множитель достигнет указанного и выведет автоматически</p>
        <p>• Формула: выигрыш = ставка × множитель в момент вывода</p>
        <p>• House edge ~1% • Мгновенный краш (1.00x) = 1% шанс</p>
      </div>
    </div>
  )
}
