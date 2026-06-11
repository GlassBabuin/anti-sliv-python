import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Gem, ArrowRight, Sparkles, Dice1, Rocket, Coins } from 'lucide-react'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

const TIPS = [
  { emoji: '🎰', text: 'Слоты — три семёрки приносят x77!', game: 'slots' },
  { emoji: '🎡', text: 'Рулетка — поставь на красное или чёрное!', game: 'roulette' },
  { emoji: '🚀', text: 'Краш — выведи до того, как ракета упадёт!', game: 'crash' },
  { emoji: '💎', text: 'Мины — найди алмазы и забери выигрыш!', game: 'mines' },
  { emoji: '🃏', text: 'Блэкджек — набери 21 или близко!', game: 'blackjack' },
  { emoji: '🎲', text: 'Кости — Snake Eyes даёт x30!', game: 'dice' },
]

const FACTS = [
  'Скучно ждать? Пока AI читает, ты можешь сорвать куш! 🎰',
  'Проверка занимает ~15 сек — хватит на пару раундов слотов! 🎲',
  'E-баллы не настоящие, но эмоции — реальные! 🔥',
  'У тебя уже есть 1000 E — попробуй удвоить пока ждёшь! 💰',
  'Отдохни от сочинений — закажи вращение рулетки! 🎡',
  'Пока AI работает, почему бы не испытать удачу? 🍀',
]

// ─── Casino Suggestion Widget ────────────────────────────────────
// Shows during loading states to entertain the user
export function CasinoSuggestion({ visible, compact = false }) {
  const navigate = useNavigate()
  const { balance } = useCasinoStore()
  const [currentTip, setCurrentTip] = useState(0)
  const [currentFact, setCurrentFact] = useState(0)

  useEffect(() => {
    if (!visible) return
    const tipInterval = setInterval(() => {
      setCurrentTip(t => (t + 1) % TIPS.length)
      setCurrentFact(f => (f + 1) % FACTS.length)
    }, 4000)
    return () => clearInterval(tipInterval)
  }, [visible])

  if (!visible) return null

  if (compact) {
    // Compact version for inline display
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        className="relative overflow-hidden rounded-xl border border-amber-500/15 bg-gradient-to-r from-amber-950/20 via-amber-900/10 to-amber-950/20"
      >
        {/* Shimmer */}
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/5 to-transparent pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-3 px-4 py-3">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20 flex items-center justify-center"
          >
            <Gem className="w-4 h-4 text-amber-400" />
          </motion.div>
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentFact}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-xs text-amber-200/60 truncate"
              >
                {FACTS[currentFact]}
              </motion.p>
            </AnimatePresence>
          </div>
          <motion.button
            onClick={() => navigate('/casino')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-600 to-yellow-500 text-black shadow-md hover:shadow-lg transition-shadow"
          >
            Играть
            <ArrowRight className="w-3 h-3" />
          </motion.button>
        </div>
      </motion.div>
    )
  }

  // Full version — animated card
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="relative overflow-hidden rounded-2xl border border-amber-500/15 shadow-[0_0_40px_rgba(255,215,0,0.05)]"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-950/30 via-[#0a0f1e] to-amber-950/20" />

      {/* Animated orbs */}
      <motion.div
        animate={{ x: [0, 20, -10, 0], y: [0, -15, 10, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-[60px] bg-amber-500/10 pointer-events-none"
      />
      <motion.div
        animate={{ x: [0, -15, 10, 0], y: [0, 10, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full blur-[50px] bg-purple-500/8 pointer-events-none"
      />

      {/* Shimmer line */}
      <div className="absolute top-0 inset-x-0 h-px">
        <motion.div
          animate={{ x: ['-30%', '130%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="w-[40%] h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent"
        />
      </div>

      <div className="relative z-10 p-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(255,215,0,0.2)]"
          >
            <span className="text-lg">🎰</span>
          </motion.div>
          <div>
            <h3 className="text-sm font-black text-amber-300">Скучно ждать?</h3>
            <p className="text-[10px] text-amber-200/40">Сходи в казино пока AI работает!</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
            <Gem className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold text-amber-400">{balance.toLocaleString()} E</span>
          </div>
        </div>

        {/* Rotating tip */}
        <div className="mb-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTip}
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -30, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
            >
              <span className="text-2xl">{TIPS[currentTip].emoji}</span>
              <p className="text-xs text-text-secondary">{TIPS[currentTip].text}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Fact ticker */}
        <div className="mb-4 h-5 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentFact}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-[11px] text-amber-200/30 italic text-center"
            >
              {FACTS[currentFact]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Quick game buttons */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: '🎰', label: 'Слоты', tab: 'slots' },
            { icon: '🎡', label: 'Рулетка', tab: 'roulette' },
            { icon: '🚀', label: 'Краш', tab: 'crash' },
            { icon: '💎', label: 'Мины', tab: 'mines' },
            { icon: '🃏', label: 'Блэкджек', tab: 'blackjack' },
            { icon: '🎲', label: 'Кости', tab: 'dice' },
          ].map(g => (
            <motion.button
              key={g.tab}
              onClick={() => navigate('/casino')}
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-amber-500/20 hover:bg-amber-500/5 transition-all"
            >
              <span className="text-lg">{g.icon}</span>
              <span className="text-[9px] font-bold text-text-tertiary">{g.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Main CTA */}
        <motion.button
          onClick={() => navigate('/casino')}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 rounded-xl text-sm font-black tracking-wider relative overflow-hidden text-black shadow-[0_4px_25px_rgba(255,215,0,0.2)]"
        >
          <motion.div
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 -z-10 rounded-xl" />
          <span className="relative z-10 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            ПЕРЕЙТИ В КАЗИНО
            <ArrowRight className="w-4 h-4" />
          </span>
        </motion.button>
      </div>
    </motion.div>
  )
}
