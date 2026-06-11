import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Flame, TrendingUp, Trophy, Award, BarChart3, Target,
  Clock, BookOpen, Star, ChevronRight, Zap, ArrowUp, ArrowDown, Minus,
  Sparkles, CheckCircle2, Lock, FileText,
} from 'lucide-react'
import { Card, ProgressBar, Badge, Skeleton, StatCard } from '../components/ui'
import { cn } from '../lib/utils.js'
import { useUIStore } from '../stores/uiStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

/* ============================================================
   DEMO DATA — displayed when API is unavailable or DB is empty
   ============================================================ */
const DEMO = {
  profile: { name: 'Ученик', total_checks: 0, average_score: 0, streak: 0, level: 1, xp: 0 },
  progress: {
    level: 1, xp: 0, xp_to_next_level: 100,
    progress_history: [],
  },
  achievements: [
    { name: 'Первое сочинение', icon: 'CheckCircle2', xp: 50, is_unlocked: false },
    { name: '5 проверок', icon: 'BookOpen', xp: 100, is_unlocked: false },
    { name: 'Серия 3 дня', icon: 'Flame', xp: 75, is_unlocked: false },
    { name: 'Серия 7 дней', icon: 'Flame', xp: 150, is_unlocked: false },
    { name: '15+ баллов', icon: 'TrendingUp', xp: 120, is_unlocked: false },
    { name: '20+ баллов', icon: 'Trophy', xp: 200, is_unlocked: false },
    { name: 'Мастер слова', icon: 'Star', xp: 300, is_unlocked: false },
    { name: 'Эксперт', icon: 'Award', xp: 500, is_unlocked: false },
  ],
  essays: [],
  focus: [],
}

/* Safe fetch — never throws, returns fallback */
async function safeFetch(url, fallback) {
  try {
    const r = await fetch(url)
    if (!r.ok) return fallback
    const data = await r.json()
    return data || fallback
  } catch {
    return fallback
  }
}

/* ============================================================
   SVG Progress Chart
   ============================================================ */
function ProgressChart({ data }) {
  const items = Array.isArray(data) ? data : []
  if (items.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
          <BarChart3 className="w-4 h-4 text-primary" /> График прогресса
        </h3>
        <div className="flex flex-col items-center justify-center h-48 text-text-tertiary text-sm gap-2">
          <Trophy className="w-8 h-8 opacity-30" />
          <span>Пройди первую проверку — здесь появится график</span>
        </div>
      </Card>
    )
  }

  const maxVal = Math.max(...items.map(d => (d.max_score || d.total_score || 22)), 1)
  const h = 180
  const w = 100

  const pts = items.map((d, i) => {
    const x = items.length > 1 ? (i / (items.length - 1)) * w : w / 2
    const y = h - (((d.total_score || 0) / maxVal) * h)
    return { x, y, score: d.total_score || 0, date: d.date || '' }
  })

  const line = pts.map(p => `${p.x},${p.y}`).join(' ')
  const area = line + ` ${w},${h} 0,${h}`

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <BarChart3 className="w-4 h-4 text-primary" />
        График прогресса
        <Badge variant="primary" className="ml-auto">{items.length} проверок</Badge>
      </h3>

      <div className="relative pl-8">
        {/* Y-axis labels + grid */}
        <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between">
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="text-[9px] font-mono text-text-tertiary w-5 text-right">
                {Math.round(maxVal * (1 - pct))}
              </span>
            </div>
          ))}
        </div>

        {/* Grid lines */}
        <div className="absolute left-6 right-0 top-0 flex flex-col justify-between pointer-events-none" style={{ height: h }}>
          {[0, 0.25, 0.5, 0.75, 1].map((_, i) => (
            <div key={i} className="border-t border-border-default/20" />
          ))}
        </div>

        {/* SVG */}
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: h }} preserveAspectRatio="none">
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--warm)" />
            </linearGradient>
          </defs>
          <polygon points={area} fill="url(#areaFill)" />
          <polyline points={line} fill="none" stroke="url(#lineStroke)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="var(--primary)" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

        {/* X labels */}
        <div className="flex justify-between mt-2">
          {items.map((d, i) => (
            <span key={i} className="text-[9px] font-mono text-text-tertiary">{(d.date || '').slice(5)}</span>
          ))}
        </div>
      </div>
    </Card>
  )
}

/* ============================================================
   Heatmap
   ============================================================ */
function Heatmap() {
  const criteria = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6']
  const weeks = ['01.06', '08.06']
  const data = [[2, 1, 1, 1, 2, 2], [2, 1, 1, 2, 2, 1]]

  const color = (v) => {
    if (v >= 2) return 'bg-score-perfect/70 shadow-sm shadow-score-perfect/20'
    if (v >= 1) return 'bg-score-warning/70 shadow-sm shadow-score-warning/20'
    return 'bg-score-bad/70 shadow-sm shadow-score-bad/20'
  }

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Target className="w-4 h-4 text-primary" /> Тепловая карта ошибок
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="text-left text-text-tertiary font-mono uppercase tracking-wider pb-2 pr-3">Нед.</th>
              {criteria.map(c => <th key={c} className="text-center text-text-tertiary font-mono uppercase tracking-wider pb-2 px-1">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.map((week, i) => (
              <tr key={i} className="border-t border-border-default/30">
                <td className="text-text-tertiary py-2 pr-3 font-mono">{weeks[i]}</td>
                {week.map((val, j) => (
                  <td key={j} className="text-center py-2 px-1">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: (i * 6 + j) * 0.03 }}
                      className={cn('w-8 h-8 rounded-lg mx-auto flex items-center justify-center text-[10px] font-bold text-white', color(val))}
                    >
                      {val}
                    </motion.div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/* ============================================================
   Achievements
   ============================================================ */
function AchievementsGrid({ achievements }) {
  const list = Array.isArray(achievements) ? achievements : []
  const icons = { CheckCircle2, BookOpen, Flame, TrendingUp, Zap, Star, Trophy, Award }
  const unlocked = list.filter(a => a.is_unlocked).length

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Trophy className="w-4 h-4 text-primary" />
        Достижения
        <Badge variant="primary" className="ml-auto">{unlocked}/{list.length || 8}</Badge>
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {list.map((ach, i) => {
          const Icon = icons[ach.icon] || Star
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, type: 'spring', stiffness: 300 }}
            >
              <div className={cn(
                'p-4 text-center rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                ach.is_unlocked
                  ? 'bg-gradient-to-br from-primary/10 to-warm/10 border-primary/20 hover:border-primary/40 cursor-pointer'
                  : 'bg-bg-elevated border-border-default opacity-40',
              )}>
                <div className={cn(
                  'w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center shadow-md',
                  ach.is_unlocked ? 'bg-gradient-primary text-white' : 'bg-bg-active text-text-tertiary',
                )}>
                  {ach.is_unlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <p className="text-xs font-bold text-text-primary truncate">{ach.name}</p>
                <p className="text-[10px] font-mono text-primary mt-1">{ach.xp} XP</p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}

/* ============================================================
   Recent Work Table
   ============================================================ */
function RecentWorkTable({ essays }) {
  const list = Array.isArray(essays) ? essays : []

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Clock className="w-4 h-4 text-primary" />
        Последние работы
        <Badge variant="primary" className="ml-auto">{list.length}</Badge>
      </h3>
      {list.length === 0 ? (
        <div className="text-sm text-text-tertiary py-8 text-center flex flex-col items-center gap-2">
          <BookOpen className="w-8 h-8 opacity-30" />
          <span>Проверь первое сочинение — оно появится здесь</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default">
                <th className="text-left text-text-tertiary font-mono uppercase tracking-wider text-[10px] py-2 px-3">Дата</th>
                <th className="text-left text-text-tertiary font-mono uppercase tracking-wider text-[10px] py-2 px-3">Предмет</th>
                <th className="text-left text-text-tertiary font-mono uppercase tracking-wider text-[10px] py-2 px-3">Балл</th>
                <th className="text-left text-text-tertiary font-mono uppercase tracking-wider text-[10px] py-2 px-3">Тренд</th>
              </tr>
            </thead>
            <tbody>
              {list.map((essay, i) => {
                const prev = list[i + 1]
                const delta = prev ? (essay.score || 0) - (prev.score || 0) : 0
                return (
                  <motion.tr
                    key={essay.id || i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-border-default/30 hover:bg-primary/[0.03] transition-colors"
                  >
                    <td className="py-3 px-3 text-text-secondary">{(essay.created_at || '').slice(0, 10)}</td>
                    <td className="py-3 px-3 text-text-secondary">{essay.subject || 'Русский'}</td>
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-text-primary">{essay.score ?? '—'}</span>
                      <span className="text-text-tertiary">/{essay.max_score ?? 22}</span>
                    </td>
                    <td className="py-3 px-3">
                      {delta > 0 ? <Badge variant="success"><ArrowUp className="w-3 h-3" />+{delta}</Badge>
                      : delta < 0 ? <Badge variant="error"><ArrowDown className="w-3 h-3" />{delta}</Badge>
                      : <Badge variant="default"><Minus className="w-3 h-3" /></Badge>}
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

/* ============================================================
   Personal Plan
   ============================================================ */
function PersonalPlan({ focusAreas }) {
  const list = Array.isArray(focusAreas) ? focusAreas : []

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Zap className="w-4 h-4 text-primary" />
        Персональный план
        {list.length > 0 && (
          <Badge variant="warm" className="ml-auto">+{list.reduce((s, a) => s + (a.potential_gain || 0), 0)} баллов</Badge>
        )}
      </h3>
      {list.length === 0 ? (
        <p className="text-sm text-text-tertiary py-4 text-center">Пройди проверку, чтобы получить рекомендации</p>
      ) : (
        <div className="space-y-3">
          {list.map((area, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 p-4 rounded-2xl bg-bg-base border border-border-default hover:border-primary/30 hover:bg-primary/[0.02] transition-all cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-md group-hover:shadow-lg transition-shadow">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary">{area.name || area.criterion}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] font-mono text-text-tertiary">
                    Сейчас: {area.current_score ?? '—'}/{area.max_score ?? '—'}
                  </span>
                  <ProgressBar value={area.current_score || 0} max={area.max_score || 3} className="h-1.5 flex-1" />
                </div>
              </div>
              <div className="flex-shrink-0">
                <Badge variant="success">+{area.potential_gain}</Badge>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-primary transition-colors mt-1" />
            </motion.div>
          ))}
        </div>
      )}
    </Card>
  )
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export function DashboardPage() {
  const userName = useUIStore(s => s.user?.name) || ''
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(DEMO.profile)
  const [progress, setProgress] = useState(DEMO.progress)
  const [achievements, setAchievements] = useState(DEMO.achievements)
  const [essays, setEssays] = useState(DEMO.essays)
  const [focusAreas, setFocusAreas] = useState(DEMO.focus)

  useEffect(() => {
    let cancelled = false

    async function load() {
      // Try to load real data from API — each call is safe
      const [p, pr, a, e, f] = await Promise.all([
        safeFetch(`${API_BASE}/api/v1/user/profile`, null),
        safeFetch(`${API_BASE}/api/v1/user/progress`, null),
        safeFetch(`${API_BASE}/api/v1/user/achievements`, null),
        safeFetch(`${API_BASE}/api/v1/user/history?limit=10`, null),
        safeFetch(`${API_BASE}/api/v1/analytics/forecast`, null),
      ])

      if (cancelled) return

      // Merge: use real data if it has substance, otherwise keep demo
      if (p && (p.total_checks > 0 || p.name)) setProfile(p)
      if (pr && (pr.level || pr.xp)) setProgress(pr)
      if (a && Array.isArray(a.achievements) && a.achievements.length > 0) setAchievements(a.achievements)
      if (e && Array.isArray(e.essays) && e.essays.length > 0) setEssays(e.essays)
      if (f && Array.isArray(f.focus_areas) && f.focus_areas.length > 0) setFocusAreas(f.focus_areas)

      setLoading(false)
    }

    load()
    return () => { cancelled = true }
  }, [])

  // Override name from auth store if available
  const displayName = userName || profile?.name || 'ученик'
  const safeProfile = profile || DEMO.profile
  const safeProgress = progress || DEMO.progress
  const safeHistory = Array.isArray(safeProgress?.progress_history) ? safeProgress.progress_history : DEMO.progress.progress_history
  const safeLevel = safeProgress?.level || safeProfile?.level || 1
  const safeXP = safeProgress?.xp || safeProfile?.xp || 0
  const safeXPNext = safeProgress?.xp_to_next_level || 100

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base py-12 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-10 w-56" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div className="min-h-screen bg-bg-base py-12 px-4" initial="hidden" animate="visible" variants={stagger}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div variants={fadeUp}>
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <motion.span
              animate={{ rotate: [0, 15, -10, 15, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 5 }}
              className="text-4xl"
            >
              👋
            </motion.span>
            Привет, {displayName}!
          </h1>
          <p className="text-text-tertiary mt-1">{
            essays.length === 0
              ? 'Начни первую проверку — здесь появится твой прогресс!'
              : 'Продолжай подготовку — ты на правильном пути!'
          }</p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Всего проверок" value={safeProfile?.total_checks || 0} icon={BookOpen} />
          <StatCard label="Средний балл" value={`${(safeProfile?.average_score || 0).toFixed(1)}/22`} icon={TrendingUp} />
          <StatCard label="Серия" value={`${safeProfile?.streak || 0} дн.`} icon={Flame} trend={safeProfile?.streak} />
          <StatCard label="Уровень" value={safeLevel} icon={Trophy} />
        </motion.div>

        {/* XP bar */}
        <motion.div variants={fadeUp}>
          <Card className="p-5 flex items-center gap-4">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-primary"
            >
              <Star className="w-6 h-6 text-white" />
            </motion.div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-text-primary">{safeXP} XP</span>
                <span className="text-xs font-mono text-text-tertiary">
                  До уровня {safeLevel + 1}: {safeXPNext} XP
                </span>
              </div>
              <ProgressBar value={safeXP} max={safeXPNext} className="h-3" />
            </div>
          </Card>
        </motion.div>

        {/* Chart */}
        <motion.div variants={fadeUp}>
          <ProgressChart data={safeHistory} />
        </motion.div>

        {/* Heatmap + Achievements */}
        <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Heatmap />
          <AchievementsGrid achievements={achievements} />
        </motion.div>

        {/* Personal plan */}
        <motion.div variants={fadeUp}>
          <PersonalPlan focusAreas={focusAreas} />
        </motion.div>

        {/* Recent work */}
        <motion.div variants={fadeUp}>
          <RecentWorkTable essays={essays} />
        </motion.div>

        {/* First time CTA */}
        {essays.length === 0 && !loading && (
          <motion.div variants={fadeUp}>
            <Card gradient className="p-8 text-center">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4 shadow-primary"
              >
                <FileText className="w-8 h-8 text-white" />
              </motion.div>
              <h3 className="text-xl font-bold text-text-primary mb-2">Проверь первое сочинение!</h3>
              <p className="text-sm text-text-secondary mb-6 max-w-md mx-auto">
                Здесь будет отображаться твой прогресс: графики, достижения, аналитика ошибок.
                Но сначала нужно проверить хотя бы одно сочинение.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/checker">
                  <Button size="lg" className="shadow-primary">
                    Проверить сочинение
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/trainer">
                  <Button size="lg" variant="secondary">
                    Открыть тренажёр
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
