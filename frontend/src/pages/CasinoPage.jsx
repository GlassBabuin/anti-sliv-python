import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gem, TrendingUp, TrendingDown, RotateCcw, History, Loader2, CheckCircle2, FileText, Clock, MessageCircle } from 'lucide-react'
import { cn } from '../lib/utils.js'
import { useCasinoStore } from '../stores/casinoStore.js'
import { useCheckerStore } from '../stores/checkerStore.js'
import { useExamStore } from '../stores/examStore.js'
import { useNavigate } from 'react-router-dom'
import { SlotMachine } from '../components/casino/SlotMachine'
import { Roulette } from '../components/casino/Roulette'
import { Blackjack } from '../components/casino/Blackjack'
import { Dice } from '../components/casino/Dice'
import { CrashGame } from '../components/casino/CrashGame'
import { Mines } from '../components/casino/Mines'

const TABS = [
  { id: 'slots', label: 'Слоты', icon: '🎰', grad: 'from-amber-500 via-yellow-400 to-amber-500', glow: 'shadow-amber-500/30' },
  { id: 'roulette', label: 'Рулетка', icon: '🎡', grad: 'from-red-500 via-rose-400 to-red-500', glow: 'shadow-red-500/25' },
  { id: 'blackjack', label: 'Блэкджек', icon: '🃏', grad: 'from-emerald-500 via-teal-400 to-emerald-500', glow: 'shadow-emerald-500/25' },
  { id: 'dice', label: 'Кости', icon: '🎲', grad: 'from-blue-500 via-indigo-400 to-blue-500', glow: 'shadow-blue-500/25' },
  { id: 'crash', label: 'Краш', icon: '🚀', grad: 'from-orange-500 via-amber-400 to-yellow-400', glow: 'shadow-orange-500/30' },
  { id: 'mines', label: 'Мины', icon: '💎', grad: 'from-cyan-500 via-blue-400 to-indigo-500', glow: 'shadow-cyan-500/30' },
]

// Floating orbs background
function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        animate={{ x: [0, 30, -20, 0], y: [0, -40, 20, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.04]"
        style={{ top: '-10%', left: '10%', background: 'radial-gradient(circle, #FFD700, transparent 70%)' }}
      />
      <motion.div
        animate={{ x: [0, -30, 20, 0], y: [0, 30, -30, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[500px] h-[500px] rounded-full blur-[150px] opacity-[0.03]"
        style={{ bottom: '-5%', right: '5%', background: 'radial-gradient(circle, #8B5CF6, transparent 70%)' }}
      />
      <motion.div
        animate={{ x: [0, 20, -10, 0], y: [0, -20, 10, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[400px] h-[400px] rounded-full blur-[120px] opacity-[0.025]"
        style={{ top: '40%', left: '50%', background: 'radial-gradient(circle, #3B82F6, transparent 70%)' }}
      />
    </div>
  )
}

// Background tasks notification — shows when checks/exams run in background
function BackgroundTasksBanner() {
  const navigate = useNavigate()
  const checkerLoading = useCheckerStore(s => s.loading)
  const checkerResult = useCheckerStore(s => s.result)
  const ocrStatus = useCheckerStore(s => s.ocrStatus)
  const examLoading = useExamStore(s => s.loading)
  const examStarted = useExamStore(s => s.examStarted)

  // Polling interval to keep the timer display updated
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 10000) // update every 10s
    return () => clearInterval(interval)
  }, [])

  // Force re-read on tick
  const examTimeLeft = useExamStore.getState().getTimeRemaining()
  void tick // use tick to trigger re-render

  const chatLoading = false // chat is in its own modal, just informational

  const tasks = []
  if (checkerLoading) tasks.push({ icon: FileText, label: 'Проверка сочинения...', color: 'text-blue-400', link: '/checker' })
  if (ocrStatus === 'loading') tasks.push({ icon: FileText, label: 'OCR распознаёт текст...', color: 'text-purple-400', link: '/checker' })
  if (checkerResult && !checkerLoading) tasks.push({ icon: CheckCircle2, label: 'Результат готов!', color: 'text-emerald-400', link: '/checker', done: true })
  if (examLoading) tasks.push({ icon: Clock, label: 'Экзамен проверяется...', color: 'text-amber-400', link: '/exam' })
  if (examStarted && !examLoading) {
    const mins = Math.floor(Math.max(0, examTimeLeft) / 60)
    const secs = Math.max(0, examTimeLeft) % 60
    tasks.push({ icon: Clock, label: `Экзамен — ${mins}:${String(secs).padStart(2, '0')}`, color: 'text-orange-400', link: '/exam' })
  }

  if (tasks.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 rounded-xl border border-amber-500/10 bg-gradient-to-r from-amber-950/15 via-[#0a0f1e] to-amber-950/15 overflow-hidden"
    >
      <div className="px-4 py-3 space-y-2">
        {tasks.map((task, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => navigate(task.link)}
            className="w-full flex items-center gap-2.5 group"
          >
            {task.done ? (
              <task.icon className={cn('w-4 h-4 flex-shrink-0', task.color)} />
            ) : (
              <Loader2 className={cn('w-4 h-4 animate-spin flex-shrink-0', task.color)} />
            )}
            <span className={cn('text-xs font-medium', task.color, 'group-hover:underline')}>
              {task.label}
            </span>
            <span className="ml-auto text-[10px] text-text-tertiary group-hover:text-text-secondary transition-colors">
              Перейти →
            </span>
          </motion.button>
        ))}
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-amber-400/10 to-transparent" />
    </motion.div>
  )
}

export function CasinoPage() {
  const [tab, setTab] = useState('slots')
  const { balance, history, totalWon, totalLost, spins, resetBalance } = useCasinoStore()
  const [balAnim, setBalAnim] = useState(null) // 'up' | 'down' | null
  const prevBal = React.useRef(balance)

  useEffect(() => {
    if (balance > prevBal.current) setBalAnim('up')
    else if (balance < prevBal.current) setBalAnim('down')
    const t = setTimeout(() => setBalAnim(null), 800)
    prevBal.current = balance
    return () => clearTimeout(t)
  }, [balance])

  return (
    <div className="min-h-screen bg-bg-base relative">
      <Background />

      <div className="relative z-10 mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">

        {/* ── Header ─────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-[0_0_40px_rgba(255,215,0,0.25)] flex-shrink-0"
            >
              <span className="text-2xl">🎰</span>
            </motion.div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary">Казино E-баллов</h1>
              <p className="text-xs text-text-tertiary">Развлекись между проверками сочинений • Шуточная валюта</p>
            </div>
          </div>
        </motion.div>

        {/* ── Balance Panel ──────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="rounded-2xl border border-amber-500/[0.08] bg-gradient-to-r from-[#0a0f1e] via-[#0e1428] to-[#0a0f1e] p-4 mb-5 relative overflow-hidden"
        >
          {/* Shimmer line */}
          <div className="absolute top-0 inset-x-0 h-px">
            <motion.div
              animate={{ x: ['-30%', '130%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="w-[40%] h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent"
            />
          </div>

          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            {/* Balance */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/15 to-amber-600/5 border border-amber-500/20 flex items-center justify-center">
                  <Gem className="w-7 h-7 text-amber-400" />
                </div>
                {/* Pulse ring */}
                <motion.div
                  className="absolute inset-0 rounded-2xl border border-amber-400/30"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </div>
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary font-semibold">Баланс</p>
                <motion.p
                  key={balance}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={cn(
                    'text-3xl font-black transition-colors',
                    balAnim === 'up' && 'text-emerald-400',
                    balAnim === 'down' && 'text-red-400',
                    !balAnim && 'text-amber-400',
                  )}
                >
                  {balance.toLocaleString()}<span className="text-base text-amber-400/40 ml-1">E</span>
                </motion.p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 ml-auto">
              <div className="text-center hidden md:block">
                <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary">Раунды</p>
                <p className="text-base font-bold text-text-primary tabular-nums">{spins}</p>
              </div>
              <div className="text-center hidden sm:block">
                <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary">Выиграл</p>
                <div className="flex items-center gap-1 justify-center">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <p className="text-sm font-bold text-emerald-400 tabular-nums">{totalWon.toLocaleString()}</p>
                </div>
              </div>
              <div className="text-center hidden sm:block">
                <p className="text-[8px] uppercase tracking-[0.2em] text-text-tertiary">Проиграл</p>
                <div className="flex items-center gap-1 justify-center">
                  <TrendingDown className="w-3 h-3 text-red-400" />
                  <p className="text-sm font-bold text-red-400 tabular-nums">{totalLost.toLocaleString()}</p>
                </div>
              </div>
              {balance < 5 && (
                <motion.button
                  onClick={resetBalance}
                  whileTap={{ scale: 0.9 }}
                  className="px-3 py-2.5 rounded-xl text-xs font-bold bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Рефилл
                </motion.button>
              )}
            </div>
          </div>

          {/* Balance bar */}
          <div className="mt-3 h-1.5 rounded-full bg-white/[0.03] overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #f59e0b, #fbbf24, #f59e0b)', backgroundSize: '200% 100%' }}
              animate={{
                width: `${Math.min(100, (balance / 1000) * 100)}%`,
                backgroundPosition: ['0% 0%', '100% 0%'],
              }}
              transition={{ width: { duration: 0.5 }, backgroundPosition: { duration: 2, repeat: Infinity } }}
            />
          </div>
        </motion.div>

        {/* ── Background tasks banner ──── */}
        <BackgroundTasksBanner />

        {/* ── Tabs ───────────────────────────────────── */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map(t => {
            const active = tab === t.id
            return (
              <motion.button
                key={t.id}
                onClick={() => setTab(t.id)}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  'relative flex items-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all duration-300',
                  active
                    ? `bg-gradient-to-r ${t.grad} text-black ${t.glow} shadow-lg`
                    : 'bg-white/[0.03] text-text-secondary border border-white/[0.05] hover:bg-white/[0.06] hover:text-text-primary',
                )}
              >
                <span className="text-base sm:text-lg">{t.icon}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </motion.button>
            )
          })}
        </div>

        {/* ── Game Area ──────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            {tab === 'slots' && <SlotMachine />}
            {tab === 'roulette' && <Roulette />}
            {tab === 'blackjack' && <Blackjack />}
            {tab === 'dice' && <Dice />}
            {tab === 'crash' && <CrashGame />}
            {tab === 'mines' && <Mines />}
          </motion.div>
        </AnimatePresence>

        {/* ── History ────────────────────────────────── */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="mt-8 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4"
          >
            <p className="text-[8px] font-bold text-text-tertiary uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
              <History className="w-3 h-3" /> История
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {history.slice(0, 25).map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className={cn(
                    'flex-shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border tabular-nums',
                    h.type === 'win'
                      ? 'bg-emerald-500/[0.07] text-emerald-400 border-emerald-500/15'
                      : 'bg-red-500/[0.05] text-red-400/70 border-red-500/10',
                  )}
                >
                  {h.type === 'win' ? '+' : ''}{h.amount} E
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Disclaimer ─────────────────────────────── */}
        <div className="mt-8 text-center space-y-1">
          <p className="text-[9px] text-text-tertiary/60">
            ⚠️ «Е-баллы» — виртуальная валюта без реальной стоимости. Мат. ожидание ≈ 0.
          </p>
          <p className="text-[9px] text-text-tertiary/40">
            Только для развлечения и образовательных целей.
          </p>
        </div>
      </div>
    </div>
  )
}
