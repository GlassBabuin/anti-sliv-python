import React, { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

// ─── Dice Rendering ──────────────────────────────────────────────
const DICE_DOTS = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
}

function DiceFace({ value, size = 80 }) {
  const dots = DICE_DOTS[value] || []
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
      {/* Face */}
      <rect x="2" y="2" width="96" height="96" rx="16"
        className="fill-gradient-to-br from-white to-gray-200"
        fill="url(#diceGrad)" stroke="rgba(0,0,0,0.15)" strokeWidth="2" />
      <defs>
        <linearGradient id="diceGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fafafa" />
          <stop offset="100%" stopColor="#e5e5e5" />
        </linearGradient>
      </defs>
      {/* Dots */}
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="10" fill="#1a1a2e" />
      ))}
    </svg>
  )
}

// ─── 3D Dice Animation ───────────────────────────────────────────
function AnimatedDice({ value, rolling }) {
  if (rolling) {
    return (
      <motion.div
        animate={{
          rotateX: [0, 90, 180, 270, 360, 90, 180, 270, 360, 0],
          rotateY: [0, 180, 360, 180, 0, 180, 360, 180, 0, 0],
          rotateZ: [0, 90, 180, 270, 360, 90, 180, 270, 360, 0],
        }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
        className="w-20 h-20"
      >
        <DiceFace value={Math.ceil(Math.random() * 6)} size={80} />
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ scale: 0.5, rotateX: 180 }}
      animate={{ scale: 1, rotateX: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className="w-20 h-20"
    >
      <DiceFace value={value} size={80} />
    </motion.div>
  )
}

// ─── Bet Types ───────────────────────────────────────────────────
const CRAPS_BETS = {
  pass:     { label: 'PASS LINE (7,11)', x: 2, desc: 'Выигрыш при 7 или 11 при Come Out' },
  dontPass: { label: "DON'T PASS (2,3,12)", x: 2, desc: 'Выигрыш при 2, 3 или 12' },
  field:    { label: 'FIELD (2,3,4,9,10,11,12)', x: 2, x12: 3, desc: 'Выигрыш при 2-4, 9-12' },
  big6:     { label: 'BIG 6', x: 2, desc: 'Выпадет 6 до 7' },
  big8:     { label: 'BIG 8', x: 2, desc: 'Выпадет 8 до 7' },
  seven:    { label: 'ANY SEVEN', x: 4, desc: 'Следующий бросок = 7' },
  eleven:   { label: 'YO-LEVEN (11)', x: 15, desc: 'Следующий бросок = 11' },
  snake:    { label: 'SNAKE EYES (2)', x: 30, desc: 'Две единицы' },
  boxcars:  { label: 'BOXCARS (12)', x: 30, desc: 'Две шестёрки' },
  hard6:    { label: 'HARD 6 (3+3)', x: 9, desc: 'Две тройки' },
  hard8:    { label: 'HARD 8 (4+4)', x: 9, desc: 'Две четвёрки' },
}

function rollDice() {
  return [Math.ceil(Math.random() * 6), Math.ceil(Math.random() * 6)]
}

// ─── Dice Game ───────────────────────────────────────────────────
export function Dice() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [rolling, setRolling] = useState(false)
  const [dice, setDice] = useState([3, 4])
  const [selectedBet, setSelectedBet] = useState('pass')
  const [lastResult, setLastResult] = useState(null)
  const [rollCount, setRollCount] = useState(0)

  const BET_OPTS = [5, 10, 25, 50, 100, 250]

  const roll = useCallback(() => {
    if (rolling || !canAfford(bet)) return
    addBalance(-bet)
    setRolling(true)
    setLastResult(null)
    setRollCount(c => c + 1)

    const [d1, d2] = rollDice()
    const total = d1 + d2
    const bt = CRAPS_BETS[selectedBet]

    setTimeout(() => {
      setDice([d1, d2])
      setRolling(false)

      let win = 0
      // Check bet
      switch (selectedBet) {
        case 'pass':    if (total === 7 || total === 11) win = bet * bt.x; break
        case 'dontPass':if (total === 2 || total === 3 || total === 12) win = bet * bt.x; break
        case 'field':
          if (total === 2 || total === 12) win = bet * (bt.x12 || bt.x)
          else if ([3,4,9,10,11].includes(total)) win = bet * bt.x
          break
        case 'big6':    if (total === 6) win = bet * bt.x; break
        case 'big8':    if (total === 8) win = bet * bt.x; break
        case 'seven':   if (total === 7) win = bet * bt.x; break
        case 'eleven':  if (total === 11) win = bet * bt.x; break
        case 'snake':   if (d1 === 1 && d2 === 1) win = bet * bt.x; break
        case 'boxcars': if (d1 === 6 && d2 === 6) win = bet * bt.x; break
        case 'hard6':  if (d1 === 3 && d2 === 3) win = bet * bt.x; break
        case 'hard8':  if (d1 === 4 && d2 === 4) win = bet * bt.x; break
      }

      if (win > 0) addBalance(win)
      setLastResult({ d1, d2, total, win })
    }, 2000)
  }, [rolling, bet, selectedBet, canAfford, addBalance])

  const total = dice[0] + dice[1]

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Table */}
      <div className="w-full max-w-lg rounded-3xl border border-emerald-700/20 bg-gradient-to-b from-[#0a1a10] via-[#0d1225] to-[#080c18] p-6 shadow-[0_0_60px_rgba(16,185,129,0.05)] relative overflow-hidden">
        {/* Felt texture */}
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_30%_40%,rgba(16,185,129,0.5),transparent_60%)]" />

        <div className="relative z-10">
          {/* Title */}
          <div className="text-center mb-5">
            <h3 className="text-xl font-black text-emerald-400/80 tracking-wide">🎲 CRAPS</h3>
            <p className="text-[10px] text-text-tertiary mt-1">Брось кости — испытай удачу</p>
          </div>

          {/* Dice area */}
          <div className="flex items-center justify-center gap-6 mb-5">
            <AnimatedDice value={dice[0]} rolling={rolling} />
            <AnimatedDice value={dice[1]} rolling={rolling} />
          </div>

          {/* Total */}
          {!rolling && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center mb-4"
            >
              <span className="text-3xl font-black text-text-primary">{total}</span>
              <span className="text-xs text-text-tertiary ml-2">сумма</span>
            </motion.div>
          )}

          {/* Result */}
          <AnimatePresence>
            {lastResult && !rolling && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  'py-4 rounded-2xl border text-center mb-4',
                  lastResult.win > 0
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-red-500/8 border-red-500/20',
                )}
              >
                {lastResult.win > 0 ? (
                  <>
                    <p className="text-emerald-400 font-bold">🎉 ВЫИГРЫШ!</p>
                    <p className="text-2xl font-black text-emerald-300 mt-1">+{lastResult.win} E</p>
                  </>
                ) : (
                  <p className="text-red-400/70 font-bold">Мимо! ({lastResult.total})</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bet type selector */}
          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-[0.15em] text-text-tertiary text-center mb-2">Тип ставки</p>
            <div className="grid grid-cols-2 gap-1.5 max-h-[200px] overflow-y-auto pr-1">
              {Object.entries(CRAPS_BETS).map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => !rolling && setSelectedBet(key)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-left transition-all border',
                    selectedBet === key
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-white/[0.02] border-white/[0.04] hover:border-emerald-500/20',
                  )}
                >
                  <p className={cn(
                    'text-[11px] font-bold',
                    selectedBet === key ? 'text-emerald-300' : 'text-text-secondary',
                  )}>
                    {info.label}
                  </p>
                  <p className="text-[9px] text-amber-400/60 mt-0.5">x{info.x}</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-text-tertiary text-center mt-2">
              {CRAPS_BETS[selectedBet].desc}
            </p>
          </div>

          {/* Chip selector */}
          <p className="text-[9px] uppercase tracking-[0.15em] text-text-tertiary text-center mb-2">Фишка</p>
          <div className="flex justify-center gap-1.5 mb-5">
            {BET_OPTS.map(b => (
              <button key={b} onClick={() => !rolling && setBet(b)}
                className={cn(
                  'w-10 h-10 rounded-full text-xs font-black border-2 transition-all flex items-center justify-center',
                  bet === b
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                    : 'bg-white/[0.04] text-text-tertiary border-white/[0.08] hover:border-amber-400/20',
                )}
              >{b}</button>
            ))}
          </div>

          {/* Roll button */}
          <motion.button
            onClick={roll}
            disabled={rolling || !canAfford(bet)}
            whileTap={{ scale: 0.97 }}
            className={cn(
              'w-full py-4 rounded-2xl text-base font-black tracking-wider transition-all',
              rolling || !canAfford(bet)
                ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white shadow-[0_4px_30px_rgba(16,185,129,0.25)]',
            )}
          >
            {rolling ? '🎲 БРОСАЮ...' : `БРОСИТЬ — ${bet} E`}
          </motion.button>
        </div>
      </div>

      {/* Rules */}
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-text-tertiary space-y-1">
        <p className="font-bold text-emerald-400/60">📖 Кости — правила Craps</p>
        <p>• Pass Line: выигрыш при сумме 7 или 11 (x2)</p>
        <p>• Field: выигрыш при 2,3,4,9,10,11,12 (x2, при 2 или 12 = x3)</p>
        <p>• Any Seven: следующий бросок = 7 (x4)</p>
        <p>• Snake Eyes / Boxcars: дубль 1-1 или 6-6 (x30)</p>
        <p>• Hard 6/8: дубль 3-3 или 4-4 (x9)</p>
      </div>
    </div>
  )
}
