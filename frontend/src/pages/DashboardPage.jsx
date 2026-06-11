import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Flame, TrendingUp, Trophy, Award, BarChart3, Target,
  Clock, BookOpen, Star, ChevronRight, Zap, ArrowUp, ArrowDown, Minus,
  Sparkles, CheckCircle2, Lock,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Skeleton, StatCard } from '../components/ui'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

/* ===== Demo data ===== */
const DEMO_PROFILE = {
  name: 'Ученик',
  total_checks: 14,
  average_score: 16.3,
  streak: 5,
  level: 7,
  xp: 840,
}

const DEMO_PROGRESS = {
  level: 7,
  xp: 840,
  xp_to_next_level: 1200,
  progress_history: [
    { date: '2026-05-28', total_score: 12, max_score: 22 },
    { date: '2026-05-30', total_score: 14, max_score: 22 },
    { date: '2026-06-01', total_score: 15, max_score: 22 },
    { date: '2026-06-03', total_score: 13, max_score: 22 },
    { date: '2026-06-05', total_score: 17, max_score: 22 },
    { date: '2026-06-07', total_score: 16, max_score: 22 },
    { date: '2026-06-09', total_score: 18, max_score: 22 },
    { date: '2026-06-11', total_score: 19, max_score: 22 },
  ],
}

const DEMO_ACHIEVEMENTS = [
  { name: 'Первое сочинение', icon: 'CheckCircle2', xp: 50, is_unlocked: true },
  { name: '5 проверок', icon: 'BookOpen', xp: 100, is_unlocked: true },
  { name: 'Серия 3 дня', icon: 'Flame', xp: 75, is_unlocked: true },
  { name: 'Серия 7 дней', icon: 'Flame', xp: 150, is_unlocked: false },
  { name: '15+ баллов', icon: 'TrendingUp', xp: 120, is_unlocked: true },
  { name: '20+ баллов', icon: 'Trophy', xp: 200, is_unlocked: false },
  { name: 'Мастер слова', icon: 'Star', xp: 300, is_unlocked: false },
  { name: 'Эксперт', icon: 'Award', xp: 500, is_unlocked: false },
]

const DEMO_ESSAYS = [
  { id: '1', created_at: '2026-06-11', subject: 'Русский', score: 19, max_score: 22 },
  { id: '2', created_at: '2026-06-09', subject: 'Русский', score: 18, max_score: 22 },
  { id: '3', created_at: '2026-06-07', subject: 'Русский', score: 16, max_score: 22 },
  { id: '4', created_at: '2026-06-05', subject: 'Русский', score: 17, max_score: 22 },
  { id: '5', created_at: '2026-06-03', subject: 'Русский', score: 13, max_score: 22 },
]

const DEMO_FOCUS = [
  { criterion: 'К2: Комментарий', potential_gain: 3, current_score: 1, max_score: 4 },
  { criterion: 'К4: Аргументация', potential_gain: 2, current_score: 1, max_score: 3 },
  { criterion: 'К6: Речь', potential_gain: 1, current_score: 2, max_score: 3 },
]

/* ===== Mini chart (no recharts dependency needed) ===== */
function ProgressChart({ data }) {
  if (!data?.length) return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <BarChart3 className="w-4 h-4 text-primary" /> График прогресса
      </h3>
      <div className="flex items-center justify-center h-48 text-text-tertiary text-sm">Пока нет данных</div>
    </Card>
  )

  const maxVal = Math.max(...data.map(d => d.max_score || 22))
  const chartH = 200
  const barW = 100 / data.length

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <BarChart3 className="w-4 h-4 text-primary" />
        График прогресса
        <Badge variant="primary" className="ml-auto">{data.length} проверок</Badge>
      </h3>

      {/* SVG chart */}
      <div className="relative" style={{ height: chartH + 40 }}>
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-text-tertiary w-6 text-right">
                {Math.round(maxVal * (1 - pct))}
              </span>
              <div className="flex-1 border-t border-border-default/30" />
            </div>
          ))}
        </div>

        {/* Bars + line */}
        <svg className="absolute left-8 right-0 top-0" height={chartH} viewBox={`0 0 100 ${chartH}`} preserveAspectRatio="none">
          {/* Area fill */}
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--warm)" />
            </linearGradient>
          </defs>

          {/* Area */}
          <polygon
            points={data.map((d, i) => {
              const x = (i / (data.length - 1)) * 100
              const y = chartH - ((d.total_score / maxVal) * chartH)
              return `${x},${y}`
            }).join(' ') + ` 100,${chartH} 0,${chartH}`}
            fill="url(#areaGrad)"
          />

          {/* Line */}
          <polyline
            points={data.map((d, i) => {
              const x = (i / (data.length - 1)) * 100
              const y = chartH - ((d.total_score / maxVal) * chartH)
              return `${x},${y}`
            }).join(' ')}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dots */}
          {data.map((d, i) => {
            const x = (i / (data.length - 1)) * 100
            const y = chartH - ((d.total_score / maxVal) * chartH)
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="1.2" fill="var(--primary)" />
                <circle cx={x} cy={y} r="2" fill="var(--primary)" opacity="0.2" />
              </g>
            )
          })}
        </svg>

        {/* X labels */}
        <div className="absolute left-8 right-0 flex justify-between" style={{ top: chartH + 8 }}>
          {data.map((d, i) => (
            <span key={i} className="text-[10px] font-mono text-text-tertiary">
              {d.date?.slice(5) || ''}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}

/* ===== Heatmap ===== */
function Heatmap() {
  const criteria = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6']
  const weeks = ['01.06', '08.06']
  const data = [
    [2, 1, 1, 1, 2, 2],
    [2, 1, 1, 2, 2, 1],
  ]

  const getColor = (v) => {
    if (v >= 2) return 'bg-score-perfect/80 shadow-sm shadow-score-perfect/20'
    if (v >= 1) return 'bg-score-warning/80 shadow-sm shadow-score-warning/20'
    return 'bg-score-bad/80 shadow-sm shadow-score-bad/20'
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
              <th className="text-left text-text-tertiary font-mono uppercase tracking-wider pb-2 pr-3">Неделя</th>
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
                      className={cn('w-8 h-8 rounded-lg mx-auto transition-all flex items-center justify-center text-[10px] font-bold text-white', getColor(val))}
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

/* ===== Achievements ===== */
function AchievementsGrid({ achievements }) {
  const IconMap = { CheckCircle2, FileText: BookOpen, Layers: BarChart3, Flame, TrendingUp, Zap, RotateCcw: BookOpen, Clock, BookOpen, Star, Trophy, Award }

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Trophy className="w-4 h-4 text-primary" />
        Достижения
        <Badge variant="primary" className="ml-auto">{achievements.filter(a => a.is_unlocked).length}/{achievements.length}</Badge>
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {achievements.map((ach, i) => {
          const Icon = IconMap[ach.icon] || Star
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 300 }}
            >
              <div className={cn(
                'p-4 text-center rounded-2xl border transition-all duration-300',
                'hover:-translate-y-1 hover:shadow-lg',
                ach.is_unlocked
                  ? 'bg-gradient-to-br from-primary/10 to-warm/10 border-primary/20 hover:border-primary/40 cursor-pointer'
                  : 'bg-bg-elevated border-border-default opacity-40',
              )}>
                <motion.div
                  animate={ach.is_unlocked ? { rotate: [0, -5, 5, 0] } : {}}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className={cn(
                    'w-12 h-12 rounded-2xl mx-auto mb-2 flex items-center justify-center shadow-md',
                    ach.is_unlocked ? 'bg-gradient-primary text-white' : 'bg-bg-active text-text-tertiary',
                  )}
                >
                  {ach.is_unlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </motion.div>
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

/* ===== Recent work ===== */
function RecentWorkTable({ essays }) {
  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Clock className="w-4 h-4 text-primary" />
        Последние работы
        <Badge variant="primary" className="ml-auto">{essays.length}</Badge>
      </h3>
      {essays.length === 0 ? (
        <div className="text-sm text-text-tertiary py-8 text-center">Пока нет проверенных сочинений</div>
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
              {essays.map((essay, i) => {
                const prev = essays[i + 1]
                const delta = prev ? (essay.score || 0) - (prev.score || 0) : 0
                return (
                  <motion.tr
                    key={essay.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-border-default/30 hover:bg-primary/[0.03] transition-colors"
                  >
                    <td className="py-3 px-3 text-text-secondary">{essay.created_at?.slice(5) || '—'}</td>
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

/* ===== Personal plan ===== */
function PersonalPlan({ focusAreas }) {
  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Zap className="w-4 h-4 text-primary" />
        Персональный план
        <Badge variant="warm" className="ml-auto">+{focusAreas.reduce((s, a) => s + a.potential_gain, 0)} баллов</Badge>
      </h3>
      <div className="space-y-3">
        {focusAreas.map((area, i) => (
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
              <p className="text-sm font-semibold text-text-primary">{area.criterion}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[10px] font-mono text-text-tertiary">
                  Сейчас: {area.current_score}/{area.max_score}
                </span>
                <ProgressBar value={area.current_score} max={area.max_score} className="h-1.5 flex-1" />
              </div>
            </div>
            <div className="flex-shrink-0">
              <Badge variant="success">+{area.potential_gain}</Badge>
            </div>
            <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-primary transition-colors mt-1" />
          </motion.div>
        ))}
      </div>
    </Card>
  )
}

/* ===== Main page ===== */
export function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [progress, setProgress] = useState(null)
  const [achievements, setAchievements] = useState([])
  const [essays, setEssays] = useState([])
  const [focusAreas, setFocusAreas] = useState([])

  useEffect(() => {
    const fetch = async () => {
      try {
        const [p, pr, a, e, f] = await Promise.all([
          fetch(`${API_BASE}/api/v1/user/profile`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/user/progress`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/user/achievements`).then(r => r.json()).catch(() => ({ achievements: [] })),
          fetch(`${API_BASE}/api/v1/user/history?limit=10`).then(r => r.json()).catch(() => ({ essays: [] })),
          fetch(`${API_BASE}/api/v1/analytics/forecast`).then(r => r.json()).catch(() => null),
        ])
        setProfile(p || DEMO_PROFILE)
        setProgress(pr || DEMO_PROGRESS)
        setAchievements(a?.achievements?.length ? a.achievements : DEMO_ACHIEVEMENTS)
        setEssays(e?.essays?.length ? e.essays : DEMO_ESSAYS)
        setFocusAreas(f?.focus_areas?.length ? f.focus_areas : DEMO_FOCUS)
      } catch {
        // Use demo data
        setProfile(DEMO_PROFILE)
        setProgress(DEMO_PROGRESS)
        setAchievements(DEMO_ACHIEVEMENTS)
        setEssays(DEMO_ESSAYS)
        setFocusAreas(DEMO_FOCUS)
      } finally { setLoading(false) }
    }
    fetch()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-bg-base py-12 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    </div>
  )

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
            Привет, {profile?.name || 'Ученик'}!
          </h1>
          <p className="text-text-tertiary mt-1">Продолжай подготовку — ты на правильном пути!</p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Всего проверок" value={profile?.total_checks || 0} icon={BookOpen} />
          <StatCard label="Средний балл" value={`${profile?.average_score?.toFixed(1) || '—'}/22`} icon={TrendingUp} />
          <StatCard label="Серия" value={`${profile?.streak || 0} дн.`} icon={Flame} trend={profile?.streak} />
          <StatCard label="Уровень" value={progress?.level || 1} icon={Trophy} />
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
                <span className="text-sm font-semibold text-text-primary">
                  {progress?.xp || 0} XP
                </span>
                <span className="text-xs font-mono text-text-tertiary">
                  До уровня {((progress?.level || 1) + 1)}: {progress?.xp_to_next_level || 100} XP
                </span>
              </div>
              <ProgressBar value={progress?.xp || 0} max={progress?.xp_to_next_level || 100} className="h-3" />
            </div>
          </Card>
        </motion.div>

        {/* Chart */}
        <motion.div variants={fadeUp}>
          <ProgressChart data={progress?.progress_history || []} />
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
      </div>
    </motion.div>
  )
}
