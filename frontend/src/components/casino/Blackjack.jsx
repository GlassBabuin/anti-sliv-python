import React, { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K']
const VALS = { A:11,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,J:10,Q:10,K:10 }

function makeDeck() {
  const d = []
  for (const s of SUITS) for (const r of RANKS) d.push({ s, r, v: VALS[r] })
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [d[i],d[j]]=[d[j],d[i]] }
  return d
}

function handVal(c) {
  let t = c.reduce((s, x) => s + x.v, 0), a = c.filter(x => x.r === 'A').length
  while (t > 21 && a > 0) { t -= 10; a-- }
  return t
}
function isBJ(c) { return c.length === 2 && handVal(c) === 21 }

// ─── Card ────────────────────────────────────────────────────────
function Card({ card, hidden, i = 0 }) {
  const red = card && (card.s === '♥' || card.s === '♦')
  if (hidden) {
    return (
      <motion.div
        initial={{ y: -80, opacity: 0, rotateZ: -15, scale: 0.6 }}
        animate={{ y: 0, opacity: 1, rotateZ: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 350, damping: 25, delay: i * 0.12 }}
        className="w-[60px] h-[84px] sm:w-[72px] sm:h-[100px] rounded-xl flex-shrink-0 relative overflow-hidden shadow-lg"
      >
        {/* Card back pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-800 via-red-900 to-red-950 border-2 border-red-700/30 rounded-xl">
          <div className="absolute inset-2 rounded-lg border border-red-600/20"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(139,0,0,0.15) 4px, rgba(139,0,0,0.15) 5px)',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-red-500/40 text-2xl font-black">?</span>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ y: -80, opacity: 0, rotateZ: -15, scale: 0.6 }}
      animate={{ y: 0, opacity: 1, rotateZ: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25, delay: i * 0.12 }}
      className="w-[60px] h-[84px] sm:w-[72px] sm:h-[100px] rounded-xl flex-shrink-0 relative shadow-lg"
      style={{ perspective: '400px' }}
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white via-gray-50 to-gray-200 border shadow-md"
        style={{ borderColor: red ? 'rgba(220,38,38,0.2)' : 'rgba(100,100,120,0.2)' }}>
        <div className="flex flex-col items-center justify-between h-full py-1.5 px-1">
          <span className={cn('text-[10px] sm:text-xs font-black self-start leading-none', red ? 'text-red-600' : 'text-gray-800')}>
            {card.r}
          </span>
          <span className={cn('text-xl sm:text-2xl', red ? 'text-red-500' : 'text-gray-700')}>
            {card.s}
          </span>
          <span className={cn('text-[10px] sm:text-xs font-black self-end leading-none rotate-180', red ? 'text-red-600' : 'text-gray-800')}>
            {card.r}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Blackjack ───────────────────────────────────────────────────
export function Blackjack() {
  const { balance, addBalance, canAfford } = useCasinoStore()
  const [bet, setBet] = useState(10)
  const [deck, setDeck] = useState([])
  const [player, setPlayer] = useState([])
  const [dealer, setDealer] = useState([])
  const [phase, setPhase] = useState('bet') // bet | play | dealer | done
  const [result, setResult] = useState(null)
  const [winAmt, setWinAmt] = useState(0)
  const BETS = [5, 10, 25, 50, 100, 250]

  const pVal = useMemo(() => handVal(player), [player])
  const dVal = useMemo(() => handVal(dealer), [dealer])

  const deal = useCallback(() => {
    if (!canAfford(bet)) return
    addBalance(-bet)
    const d = makeDeck()
    const p = [d[0], d[2]]
    const dl = [d[1], d[3]]
    const rem = d.slice(4)
    setDeck(rem)
    setPlayer(p)
    setDealer(dl)
    setResult(null)
    setWinAmt(0)

    if (isBJ(p) && isBJ(dl)) {
      setPhase('done'); setResult('push'); addBalance(bet); setWinAmt(bet)
    } else if (isBJ(p)) {
      setPhase('done'); setResult('bj')
      const w = Math.floor(bet * 2.5); addBalance(w); setWinAmt(w)
    } else {
      setPhase('play')
    }
  }, [bet, canAfford, addBalance])

  const finishRound = useCallback((pH, dH, b, dk) => {
    setPhase('dealer')
    let dd = [...dH], ddk = dk || [...deck]
    while (handVal(dd) < 17) { dd.push(ddk[0]); ddk = ddk.slice(1) }
    setDealer(dd); setDeck(ddk)

    setTimeout(() => {
      setPhase('done')
      const pv = handVal(pH), dv = handVal(dd)
      if (dv > 21) {
        setResult('win'); const w = b * 2; addBalance(w); setWinAmt(w)
      } else if (pv > dv) {
        setResult('win'); const w = b * 2; addBalance(w); setWinAmt(w)
      } else if (pv === dv) {
        setResult('push'); addBalance(b); setWinAmt(b)
      } else {
        setResult('lose'); setWinAmt(0)
      }
    }, 700)
  }, [deck, addBalance])

  const hit = useCallback(() => {
    if (phase !== 'play') return
    const c = deck[0], np = [...player, c], nd = deck.slice(1)
    setPlayer(np); setDeck(nd)
    if (handVal(np) > 21) { setPhase('done'); setResult('bust') }
    else if (handVal(np) === 21) finishRound(np, dealer, bet, nd)
  }, [phase, deck, player, dealer, bet, finishRound])

  const stand = useCallback(() => {
    if (phase !== 'play') return
    finishRound(player, dealer, bet, deck)
  }, [phase, player, dealer, bet, deck, finishRound])

  const dbl = useCallback(() => {
    if (phase !== 'play' || player.length !== 2 || !canAfford(bet)) return
    addBalance(-bet)
    const b2 = bet * 2, c = deck[0], np = [...player, c], nd = deck.slice(1)
    setPlayer(np); setDeck(nd)
    if (handVal(np) > 21) { setPhase('done'); setResult('bust') }
    else finishRound(np, dealer, b2, nd)
  }, [phase, player, deck, dealer, bet, canAfford, addBalance, finishRound])

  const MSGS = {
    bj:   { t: 'БЛЭКДЖЕК! 🃏', c: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
    win:  { t: 'ПОБЕДА! 💪', c: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
    push: { t: 'НИЧЬЯ 🤝', c: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
    bust: { t: 'ПЕРЕБОР! 💥', c: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
    lose: { t: 'ДИЛЕР ПОБЕДИЛ 😔', c: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-lg rounded-3xl border border-emerald-700/15 bg-gradient-to-b from-[#091a10] via-[#0d1225] to-[#080c18] p-5 shadow-[0_0_60px_rgba(16,185,129,0.04)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle_at_50%_30%,rgba(16,185,129,0.4),transparent_60%)]" />

        <div className="relative z-10">
          {/* Dealer */}
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-[0.15em]">Дилер</span>
              {dealer.length > 0 && (
                <span className={cn('text-xs font-mono px-1.5 py-0.5 rounded',
                  dVal > 21 ? 'text-red-400 bg-red-500/10' : 'text-white/50 bg-white/5')}>
                  {phase === 'play' ? '?' : dVal}
                </span>
              )}
            </div>
            <div className="flex gap-2 min-h-[100px] items-center">
              {dealer.map((c, i) => <Card key={`d${i}`} card={c} hidden={phase === 'play' && i === 1} i={i} />)}
              {dealer.length === 0 && <div className="w-[60px] h-[84px] sm:w-[72px] sm:h-[100px] rounded-xl border-2 border-dashed border-white/[0.06] flex items-center justify-center text-white/10 text-xl">♠</div>}
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-emerald-500/15 to-transparent my-3" />

          {/* Player */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-bold text-amber-500/50 uppercase tracking-[0.15em]">Ты</span>
              {player.length > 0 && (
                <span className={cn('text-xs font-mono px-1.5 py-0.5 rounded',
                  pVal > 21 ? 'text-red-400 bg-red-500/10' : pVal === 21 ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/50 bg-white/5')}>
                  {pVal}
                </span>
              )}
            </div>
            <div className="flex gap-2 min-h-[100px] items-center">
              {player.map((c, i) => <Card key={`p${i}`} card={c} i={i} />)}
              {player.length === 0 && <div className="w-[60px] h-[84px] sm:w-[72px] sm:h-[100px] rounded-xl border-2 border-dashed border-white/[0.06] flex items-center justify-center text-white/10 text-xl">♥</div>}
            </div>
          </div>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                className={cn('py-4 rounded-2xl border text-center mb-4', MSGS[result].bg)}>
                <p className={cn('text-lg font-black', MSGS[result].c)}>{MSGS[result].t}</p>
                {winAmt > 0 && <p className="text-xl font-black text-amber-400 mt-1">+{winAmt} E</p>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          {phase === 'bet' && (
            <div>
              <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                {BETS.map(b => (
                  <button key={b} onClick={() => setBet(b)}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-bold border transition-all',
                      bet === b ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-white/[0.03] text-text-tertiary border-white/[0.06]',
                      balance < b && 'opacity-25')}>
                    {b}
                  </button>
                ))}
              </div>
              <motion.button onClick={deal} disabled={!canAfford(bet)} whileTap={{ scale: 0.97 }}
                className={cn('w-full py-3.5 rounded-2xl text-sm font-black tracking-wider transition-all',
                  canAfford(bet) ? 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black shadow-[0_4px_25px_rgba(255,215,0,0.2)]'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed')}>
                РАЗДАТЬ — {bet} E
              </motion.button>
            </div>
          )}

          {phase === 'play' && (
            <div className="flex gap-2">
              <motion.button onClick={hit} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3 rounded-xl text-sm font-black bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg">
                ЕЩЁ 🃏
              </motion.button>
              <motion.button onClick={stand} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3 rounded-xl text-sm font-black bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg">
                СТОП ✋
              </motion.button>
              {player.length === 2 && canAfford(bet) && (
                <motion.button onClick={dbl} whileTap={{ scale: 0.97 }}
                  className="flex-1 py-3 rounded-xl text-sm font-black bg-gradient-to-r from-amber-600 to-yellow-500 text-black shadow-lg">
                  x2 💰
                </motion.button>
              )}
            </div>
          )}

          {phase === 'dealer' && (
            <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1, repeat: Infinity }}
              className="text-center py-3 text-sm text-emerald-400 font-bold">
              Дилер ходит...
            </motion.p>
          )}

          {phase === 'done' && (
            <motion.button onClick={() => { setPhase('bet'); setPlayer([]); setDealer([]); setResult(null) }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 rounded-2xl text-sm font-black tracking-wider bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 text-black shadow-[0_4px_25px_rgba(255,215,0,0.2)]">
              НОВАЯ РУКА
            </motion.button>
          )}
        </div>
      </div>

      <div className="w-full max-w-lg rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-text-tertiary space-y-0.5">
        <p className="font-bold text-emerald-400/50">📖 Правила</p>
        <p>• Блэкджек = x2.5 • Обычная победа = x2 • Ничья = возврат</p>
        <p>• Дилер стоит на 17+ • Удвоение: одна карта и стоп</p>
      </div>
    </div>
  )
}
