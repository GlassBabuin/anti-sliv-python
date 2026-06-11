import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Crash Config ────────────────────────────────────────────────
function generateCrashPoint() {
  const r = Math.random()
  if (r < 0.01) return 1.00
  const raw = 0.99 / (1 - r)
  if (!isFinite(raw) || raw < 1) return 1.00
  return parseFloat(raw.toFixed(2))
}

// ─── Canvas Graph Component ──────────────────────────────────────
function CrashGraph({ phase, multiplier, crashPoint, history }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const dataRef = useRef([{ t: 0, m: 1 }])
  const startTimeRef = useRef(performance.now())

  // Reset data when new round starts
  useEffect(() => {
    if (phase === 'flying') {
      dataRef.current = [{ t: 0, m: 1 }]
      startTimeRef.current = performance.now()
    }
  }, [phase])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const pad = { t: 20, r: 20, b: 40, l: 55 }
    const gW = W - pad.l - pad.r
    const gH = H - pad.t - pad.b

    function maxMult() {
      const dm = dataRef.current
      if (dm.length === 0) return 2
      const m = Math.max(...dm.map(d => d.m), crashPoint || 2, 2)
      return Math.ceil(m * 1.3)
    }

    function maxTime() {
      const dm = dataRef.current
      if (dm.length === 0) return 10
      const t = Math.max(...dm.map(d => d.t), 10)
      return Math.ceil(t * 1.2)
    }

    function mToY(m) { return pad.t + gH - (m / maxMult()) * gH }
    function tToX(t) { return pad.l + (t / maxTime()) * gW }

    function draw() {
      ctx.clearRect(0, 0, W, H)

      // ─── Background ───
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H)
      bgGrad.addColorStop(0, '#050816')
      bgGrad.addColorStop(0.5, '#080c20')
      bgGrad.addColorStop(1, '#0a0e1a')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, W, H)

      // ─── Stars ───
      for (let i = 0; i < 50; i++) {
        const sx = ((i * 137.5) % W)
        const sy = ((i * 73.1) % H)
        const sb = 0.1 + ((i * 17) % 30) / 100
        ctx.fillStyle = `rgba(255,255,255,${sb})`
        ctx.fillRect(sx, sy, 1, 1)
      }

      // ─── Grid lines ───
      const mm = maxMult()
      const mt = maxTime()
      ctx.strokeStyle = 'rgba(255,255,255,0.03)'
      ctx.lineWidth = 1

      // Horizontal grid + labels
      const mStep = mm <= 5 ? 0.5 : mm <= 20 ? 2 : mm <= 50 ? 5 : 10
      for (let m = 1; m <= mm; m += mStep) {
        const y = mToY(m)
        if (y < pad.t || y > H - pad.b) continue
        ctx.beginPath()
        ctx.moveTo(pad.l, y)
        ctx.lineTo(W - pad.r, y)
        ctx.stroke()

        ctx.fillStyle = 'rgba(255,255,255,0.15)'
        ctx.font = '10px Inter, sans-serif'
        ctx.textAlign = 'right'
        ctx.fillText(`${m.toFixed(m < 10 ? 1 : 0)}x`, pad.l - 8, y + 3)
      }

      // Vertical grid + labels
      const tStep = mt <= 10 ? 2 : mt <= 30 ? 5 : 10
      for (let t = 0; t <= mt; t += tStep) {
        const x = tToX(t)
        if (x < pad.l || x > W - pad.r) continue
        ctx.beginPath()
        ctx.moveTo(x, pad.t)
        ctx.lineTo(x, H - pad.b)
        ctx.stroke()

        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        ctx.font = '10px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`${t}s`, x, H - pad.b + 18)
      }

      // ─── Axes ───
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(pad.l, pad.t)
      ctx.lineTo(pad.l, H - pad.b)
      ctx.lineTo(W - pad.r, H - pad.b)
      ctx.stroke()

      const data = dataRef.current
      if (data.length < 2) return

      // ─── Area fill under curve ───
      const isCrashed = phase === 'crashed'
      const isWin = phase === 'cashed'

      ctx.save()
      ctx.beginPath()
      ctx.moveTo(tToX(data[0].t), mToY(data[0].m))
      for (let i = 1; i < data.length; i++) {
        ctx.lineTo(tToX(data[i].t), mToY(data[i].m))
      }
      ctx.lineTo(tToX(data[data.length - 1].t), mToY(0))
      ctx.lineTo(tToX(data[0].t), mToY(0))
      ctx.closePath()

      const areaGrad = ctx.createLinearGradient(0, pad.t, 0, H - pad.b)
      if (isCrashed) {
        areaGrad.addColorStop(0, 'rgba(239,68,68,0.15)')
        areaGrad.addColorStop(1, 'rgba(239,68,68,0)')
      } else if (isWin) {
        areaGrad.addColorStop(0, 'rgba(16,185,129,0.15)')
        areaGrad.addColorStop(1, 'rgba(16,185,129,0)')
      } else {
        areaGrad.addColorStop(0, 'rgba(251,191,36,0.12)')
        areaGrad.addColorStop(1, 'rgba(251,191,36,0)')
      }
      ctx.fillStyle = areaGrad
      ctx.fill()
      ctx.restore()

      // ─── Curve line ───
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(tToX(data[0].t), mToY(data[0].m))
      for (let i = 1; i < data.length; i++) {
        ctx.lineTo(tToX(data[i].t), mToY(data[i].m))
      }
      const lineGrad = ctx.createLinearGradient(pad.l, 0, W - pad.r, 0)
      if (isCrashed) {
        lineGrad.addColorStop(0, '#f87171')
        lineGrad.addColorStop(1, '#ef4444')
      } else if (isWin) {
        lineGrad.addColorStop(0, '#34d399')
        lineGrad.addColorStop(1, '#10b981')
      } else {
        lineGrad.addColorStop(0, '#fbbf24')
        lineGrad.addColorStop(1, '#f59e0b')
      }
      ctx.strokeStyle = lineGrad
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.shadowColor = isCrashed ? 'rgba(239,68,68,0.4)' : isWin ? 'rgba(16,185,129,0.4)' : 'rgba(251,191,36,0.4)'
      ctx.shadowBlur = 12
      ctx.stroke()
      ctx.restore()

      // ─── Rocket at end of line ───
      const lastPt = data[data.length - 1]
      const rx = tToX(lastPt.t)
      const ry = mToY(lastPt.m)

      if (phase === 'flying' || phase === 'cashed') {
        // Glow
        ctx.save()
        const rocketGlow = ctx.createRadialGradient(rx, ry, 0, rx, ry, 25)
        rocketGlow.addColorStop(0, 'rgba(251,191,36,0.3)')
        rocketGlow.addColorStop(1, 'transparent')
        ctx.fillStyle = rocketGlow
        ctx.fillRect(rx - 25, ry - 25, 50, 50)
        ctx.restore()

        // Rocket emoji
        ctx.font = '28px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('🚀', rx, ry - 2)

        // Flame particles behind rocket
        for (let i = 0; i < 5; i++) {
          const fx = rx - 8 + Math.random() * 16
          const fy = ry + 12 + Math.random() * 15
          const fs = 2 + Math.random() * 3
          const fc = ['#fbbf24', '#f97316', '#ef4444', '#fff'][Math.floor(Math.random() * 4)]
          ctx.beginPath()
          ctx.arc(fx, fy, fs, 0, Math.PI * 2)
          ctx.fillStyle = fc
          ctx.globalAlpha = 0.3 + Math.random() * 0.5
          ctx.fill()
          ctx.globalAlpha = 1
        }
      }

      // ─── Crash marker ───
      if (isCrashed) {
        // Red X
        ctx.save()
        ctx.beginPath()
        ctx.arc(rx, ry, 16, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(239,68,68,0.2)'
        ctx.fill()
        ctx.strokeStyle = '#ef4444'
        ctx.lineWidth = 2
        ctx.stroke()

        ctx.font = 'bold 18px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#ef4444'
        ctx.fillText('✕', rx, ry)
        ctx.restore()

        // Flash overlay
        ctx.save()
        ctx.fillStyle = `rgba(239,68,68,${Math.max(0, 0.1 * (1 - (performance.now() - startTimeRef.current) / 1000))})`
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }

      // ─── Current multiplier text on graph ───
      if (phase === 'flying') {
        ctx.save()
        ctx.font = 'bold 13px Inter, sans-serif'
        ctx.textAlign = 'left'
        const labelX = Math.min(rx + 20, W - pad.r - 60)
        const labelY = Math.max(ry - 15, pad.t + 15)
        ctx.fillStyle = 'rgba(0,0,0,0.5)'
        ctx.fillRect(labelX - 4, labelY - 10, 52, 18)
        ctx.fillStyle = '#fbbf24'
        ctx.fillText(`${lastPt.m.toFixed(2)}x`, labelX, labelY + 2)
        ctx.restore()
      }
    }

    // ─── Animation loop for flying phase ───
    if (phase === 'flying') {
      const tick = () => {
        const now = performance.now()
        const elapsed = (now - startTimeRef.current) / 1000
        const currentMult = Math.pow(Math.E, 0.07 * elapsed)

        if (currentMult >= crashPoint) {
          dataRef.current.push({ t: elapsed, m: crashPoint })
          draw()
          return
        }

        // Sample every ~60ms
        const lastT = dataRef.current[dataRef.current.length - 1].t
        if (elapsed - lastT >= 0.06) {
          dataRef.current.push({ t: elapsed, m: parseFloat(currentMult.toFixed(3)) })
        }
        draw()
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } else {
      draw()
    }

    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [phase, crashPoint, multiplier])

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={380}
      className="w-full rounded-2xl"
      style={{ imageRendering: 'auto' }}
    />
  )
}

// ─── History Strip ───────────────────────────────────────────────
function HistoryStrip({ items }) {
  if (!items || items.length === 0) return null
  return (
    <div className="w-full max-w-lg">
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {items.map((h, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.03 }}
            className={cn(
              'flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border tabular-nums',
              h < 2 ? 'bg-red-500/10 text-red-400 border-red-500/20' :
              h < 5 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
            )}
          >
            {h.toFixed(2)}x
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ─── Crash Game ──────────────────────────────────────────────────
export function CrashGame() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [autoCashout, setAutoCashout] = useState(0)
  const [phase, setPhase] = useState('waiting') // waiting | flying | crashed | cashed
  const [multiplier, setMultiplier] = useState(1.00)
  const [crashPoint, setCrashPoint] = useState(2.00)
  const [gameHistory, setGameHistory] = useState([])
  const [cashedOut, setCashedOut] = useState(false)
  const [winAmount, setWinAmount] = useState(0)
  const [shakeIt, setShakeIt] = useState(false)

  const BETS = [5, 10, 25, 50, 100, 250, 500]
  const AUTO_OPTIONS = [0, 1.5, 2, 3, 5, 10, 25, 50, 100]
  const rafRef = useRef(null)
  const startTimeRef = useRef(null)
  const cashedRef = useRef(false)

  const startRound = useCallback(() => {
    if (phase !== 'waiting' && phase !== 'crashed' && phase !== 'cashed') return
    if (!canAfford(bet)) return

    const cp = generateCrashPoint()
    setCrashPoint(cp)
    addBalance(-bet)
    setPhase('flying')
    setMultiplier(1.00)
    setCashedOut(false)
    setWinAmount(0)
    cashedRef.current = false

    const startTime = performance.now()
    startTimeRef.current = startTime

    const tick = (now) => {
      const elapsed = (now - startTime) / 1000
      const currentMult = Math.pow(Math.E, 0.07 * elapsed)

      if (currentMult >= cp) {
        setMultiplier(parseFloat(cp.toFixed(2)))
        setPhase('crashed')
        setGameHistory(prev => [cp, ...prev].slice(0, 20))
        setShakeIt(true)
        setTimeout(() => setShakeIt(false), 500)
        return
      }

      setMultiplier(parseFloat(currentMult.toFixed(2)))

      // Auto cashout
      if (autoCashout > 0 && currentMult >= autoCashout && !cashedRef.current) {
        cashedRef.current = true
        const win = Math.floor(bet * autoCashout)
        addBalance(win)
        setCashedOut(true)
        setWinAmount(win)
        setPhase('cashed')
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        return
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [phase, bet, autoCashout, canAfford, addBalance])

  const doCashout = useCallback(() => {
    if (phase !== 'flying' || cashedOut) return
    cashedRef.current = true
    const win = Math.floor(bet * multiplier)
    addBalance(win)
    setCashedOut(true)
    setWinAmount(win)
    setPhase('cashed')
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [phase, cashedOut, bet, multiplier, addBalance])

  useEffect(() => {
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])

  const isFlying = phase === 'flying'
  const isCrashed = phase === 'crashed'
  const isCashed = phase === 'cashed'
  const canStart = phase === 'waiting' || phase === 'crashed' || phase === 'cashed'

  const multColor = multiplier < 2 ? 'text-white' : multiplier < 5 ? 'text-amber-400' : multiplier < 10 ? 'text-orange-400' : 'text-red-400'

  return (
    <div className="flex flex-col items-center gap-5">
      {/* ─── Graph Area ─────────────────────────── */}
      <motion.div
        animate={shakeIt ? { x: [0, -4, 4, -3, 3, -1, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-lg rounded-3xl border border-amber-500/10 bg-gradient-to-b from-[#050816] via-[#080c20] to-[#0a0e1a] overflow-hidden shadow-[0_0_60px_rgba(255,215,0,0.04)]"
      >
        <CrashGraph phase={phase} multiplier={multiplier} crashPoint={crashPoint} history={gameHistory} />

        {/* Multiplier overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ paddingTop: 30 }}>
          <AnimatePresence mode="wait">
            {phase === 'waiting' && (
              <motion.div key="wait" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
                <p className="text-4xl sm:text-5xl font-black text-white/15 tabular-nums">1.00x</p>
                <motion.p
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-xs text-text-tertiary mt-2"
                >
                  Сделай ставку и лети 🚀
                </motion.p>
              </motion.div>
            )}

            {isFlying && (
              <motion.div key="fly" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
                <motion.p
                  animate={{ textShadow: ['0 0 20px rgba(251,191,36,0.3)', '0 0 40px rgba(251,191,36,0.5)', '0 0 20px rgba(251,191,36,0.3)'] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className={cn('text-5xl sm:text-6xl font-black tabular-nums', multColor)}
                >
                  {multiplier.toFixed(2)}x
                </motion.p>
              </motion.div>
            )}

            {isCrashed && (
              <motion.div key="crash" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: [0.5, 1.2, 1] }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="text-center">
                <p className="text-sm font-bold text-red-500/70 mb-1">💥 КРАШ!</p>
                <p className="text-5xl sm:text-6xl font-black text-red-400 tabular-nums drop-shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                  {crashPoint.toFixed(2)}x
                </p>
              </motion.div>
            )}

            {isCashed && (
              <motion.div key="cash" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: [0.5, 1.15, 1] }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="text-center">
                <p className="text-sm font-bold text-emerald-400/70 mb-1">✅ ВЫВОД!</p>
                <p className="text-5xl sm:text-6xl font-black text-amber-400 tabular-nums drop-shadow-[0_0_30px_rgba(251,191,36,0.4)]">
                  {multiplier.toFixed(2)}x
                </p>
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  className="text-xl font-black text-emerald-400 mt-2"
                >
                  +{winAmount.toLocaleString()} E
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Crash flash overlay */}
        <AnimatePresence>
          {isCrashed && (
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 bg-red-500/10 pointer-events-none z-30 rounded-3xl"
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* History */}
      <HistoryStrip items={gameHistory} />

      {/* ─── Controls Panel ─────────────────────── */}
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/10 bg-gradient-to-b from-[#0d1225] to-[#080c18] p-5 shadow-[0_0_40px_rgba(255,215,0,0.03)]">

        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Bet selector */}
          <div>
            <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary mb-2 font-bold">Ставка</p>
            <div className="flex flex-wrap gap-1">
              {BETS.map(b => (
                <motion.button
                  key={b}
                  onClick={() => canStart && setBet(b)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={!canStart}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all',
                    bet === b
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[0_0_10px_rgba(255,215,0,0.1)]'
                      : 'bg-white/[0.03] text-text-tertiary border-white/[0.06] hover:border-amber-500/20',
                    !canStart && 'opacity-40',
                  )}
                >{b}</motion.button>
              ))}
            </div>
          </div>

          {/* Auto cashout selector */}
          <div>
            <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary mb-2 font-bold">Авто-вывод</p>
            <div className="flex flex-wrap gap-1">
              {AUTO_OPTIONS.map(a => (
                <motion.button
                  key={a}
                  onClick={() => canStart && setAutoCashout(a)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={!canStart}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all',
                    autoCashout === a
                      ? 'bg-blue-500/15 text-blue-300 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                      : 'bg-white/[0.03] text-text-tertiary border-white/[0.06] hover:border-blue-500/20',
                    !canStart && 'opacity-40',
                  )}
                >{a === 0 ? 'РУЧН' : `${a}x`}</motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Info bar */}
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[10px] text-text-tertiary">
            Баланс: <span className="text-amber-400 font-bold">{balance.toLocaleString()} E</span>
          </span>
          {autoCashout > 0 && (
            <span className="text-[10px] text-blue-400/60">
              Авто-вывод: <span className="text-blue-300 font-bold">{autoCashout}x</span> → {Math.floor(bet * autoCashout)} E
            </span>
          )}
        </div>

        {/* ─── Main Action Button ─── */}
        <AnimatePresence mode="wait">
          {canStart ? (
            <motion.button
              key="start"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              onClick={startRound}
              disabled={!canAfford(bet)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all relative overflow-hidden',
                canAfford(bet)
                  ? 'text-black shadow-[0_4px_30px_rgba(255,215,0,0.25)]'
                  : 'bg-gray-800/50 text-gray-600 cursor-not-allowed',
              )}
            >
              {canAfford(bet) && (
                <>
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 -z-10 rounded-2xl" />
                </>
              )}
              <span className="relative z-10">🚀 ПОЛЕТЕЛИ — {bet} E</span>
            </motion.button>
          ) : isFlying && !cashedOut ? (
            <motion.button
              key="cashout"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              onClick={doCashout}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all relative overflow-hidden text-white shadow-[0_4px_30px_rgba(16,185,129,0.3)]"
            >
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 -z-10 rounded-2xl" />
              <span className="relative z-10">
                💰 ВЫВЕСТИ <span className="tabular-nums">{Math.floor(bet * multiplier)}</span> E ({multiplier.toFixed(2)}x)
              </span>
            </motion.button>
          ) : (
            <motion.button
              key="restart"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              onClick={startRound}
              disabled={!canAfford(bet)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all relative overflow-hidden',
                canAfford(bet)
                  ? 'text-black shadow-[0_4px_30px_rgba(255,215,0,0.25)]'
                  : 'bg-gray-800/50 text-gray-600 cursor-not-allowed',
              )}
            >
              {canAfford(bet) && (
                <>
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 -z-10 rounded-2xl" />
                </>
              )}
              <span className="relative z-10">🔄 ИГРАТЬ ЕЩЁ — {bet} E</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Stats row */}
        {gameHistory.length > 0 && (
          <div className="mt-3 flex items-center justify-between text-[10px] text-text-tertiary/60">
            <span>Раундов: {gameHistory.length}</span>
            <span>Макс: {Math.max(...gameHistory).toFixed(2)}x</span>
            <span>Мин: {Math.min(...gameHistory).toFixed(2)}x</span>
          </div>
        )}
      </div>

      {/* Rules */}
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-text-tertiary space-y-0.5">
        <p className="font-bold text-amber-400/50 mb-1">📖 Crash — правила</p>
        <p>• Множитель растёт с 1.00x — нажми «Вывести» чтобы забрать</p>
        <p>• Ракета может крашнуться в любой момент — ставка сгорает</p>
        <p>• Авто-вывод: множитель достигнет указанного и выведет автоматически</p>
        <p>• Выигрыш = ставка × множитель в момент вывода • House edge ~1%</p>
      </div>
    </div>
  )
}
