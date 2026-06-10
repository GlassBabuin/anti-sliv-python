import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Flame, TrendingUp, Trophy, Award, BarChart3, Target,
  Clock, BookOpen, Star, ChevronRight, Loader2, Check, XCircle,
  Zap, ArrowUp, ArrowDown, Minus,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Skeleton, StatCard } from '../components/ui'
import { cn } from '../lib/utils.js'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

function ProgressChart({ data }) {
  if (!data?.length) return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <BarChart3 className="w-4 h-4 text-primary" /> График прогресса
      </h3>
      <div className="flex items-center justify-center h-48 text-text-tertiary text-sm">Пока нет данных</div>
    </Card>
  )

  const chartData = data.map(d => ({ date: d.date?.slice(5) || '', score: d.total_score || 0, max: d.max_score || 22 }))

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <BarChart3 className="w-4 h-4 text-primary" /> График прогресса
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
          <XAxis dataKey="date" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
          <YAxis domain={[0, 22]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
          <Tooltip contentStyle={{ background: 'var(--bg-floating)', border: '1px solid var(--border-strong)', borderRadius: '12px', color: 'var(--text-primary)' }} />
          <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: 'var(--primary)', r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}

function Heatmap({ weeks, criteria, data }) {
  const getColor = (v) => {
    if (v >= 2) return 'bg-score-perfect'
    if (v >= 1) return 'bg-score-warning'
    return 'bg-score-bad'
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
              <th className="text-left text-text-tertiary font-mono uppercase tracking-wider pb-2 pr-2">Неделя</th>
              {criteria?.map(c => <th key={c} className="text-center text-text-tertiary font-mono uppercase tracking-wider pb-2 px-1">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {data?.map((week, i) => (
              <tr key={i} className="border-t border-border-default/30">
                <td className="text-text-tertiary py-1.5 pr-2 font-mono">{weeks?.[i]}</td>
                {week?.map((val, j) => (
                  <td key={j} className="text-center py-1.5 px-1">
                    <div className={cn('w-6 h-6 rounded-md mx-auto transition-colors', getColor(val))} />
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

function AchievementsGrid({ achievements }) {
  const IconMap = { CheckCircle2: Check, FileText: BookOpen, Layers: BarChart3, Flame, TrendingUp, Zap, RotateCcw: BookOpen, Clock, BookOpen, Star, Trophy, Award }

  if (!achievements?.length) return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Trophy className="w-4 h-4 text-primary" /> Достижения
      </h3>
      <div className="flex items-center justify-center h-24 text-text-tertiary text-sm">Пока нет достижений</div>
    </Card>
  )

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Trophy className="w-4 h-4 text-primary" /> Достижения
        <Badge variant="primary">{achievements.filter(a => a.is_unlocked).length}/{achievements.length}</Badge>
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {achievements.map((ach, i) => {
          const Icon = IconMap[ach.icon] || Star
          return (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}>
              <Card hover className={cn('p-3 text-center', ach.is_unlocked ? 'border-primary/30' : 'opacity-50')}>
                <div className={cn('w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center', ach.is_unlocked ? 'bg-primary-subtle' : 'bg-bg-active')}>
                  <Icon className={cn('w-5 h-5', ach.is_unlocked ? 'text-primary' : 'text-text-tertiary')} />
                </div>
                <p className="text-xs font-bold text-text-primary truncate">{ach.name}</p>
                <p className="text-[10px] text-text-tertiary mt-0.5">{ach.xp} XP</p>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}

function RecentWorkTable({ essays }) {
  if (!essays?.length) return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Clock className="w-4 h-4 text-primary" /> Последние работы
      </h3>
      <div className="text-sm text-text-tertiary py-8 text-center">Пока нет проверенных сочинений</div>
    </Card>
  )

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Clock className="w-4 h-4 text-primary" /> Последние работы
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-default">
              <th className="text-left text-text-tertiary font-mono uppercase tracking-wider text-[10px] py-2 px-3">#</th>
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
                <tr key={essay.id} className="border-b border-border-default/30 hover:bg-bg-elevated/50 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-text-tertiary">{essay.id?.slice(0, 8) || `#${essays.length - i}`}</td>
                  <td className="py-2.5 px-3 text-text-secondary">{essay.created_at?.slice(0, 10) || '—'}</td>
                  <td className="py-2.5 px-3 text-text-secondary">{essay.subject || 'Русский'}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-text-primary">{essay.score ?? '—'}/{essay.max_score ?? 22}</td>
                  <td className="py-2.5 px-3">
                    {delta > 0 ? <Badge variant="success"><ArrowUp className="w-3 h-3" />+{delta}</Badge>
                    : delta < 0 ? <Badge variant="error"><ArrowDown className="w-3 h-3" />{delta}</Badge>
                    : <Badge variant="default"><Minus className="w-3 h-3" />0</Badge>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function PersonalPlan({ focusAreas }) {
  if (!focusAreas?.length) return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Zap className="w-4 h-4 text-primary" /> Персональный план
      </h3>
      <p className="text-sm text-text-tertiary">Пройди проверку, чтобы получить рекомендации</p>
    </Card>
  )

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Zap className="w-4 h-4 text-primary" /> Персональный план
      </h3>
      <div className="space-y-3">
        {focusAreas.map((area, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-bg-base border border-border-default hover:border-primary/20 transition-colors">
            <div className="w-6 h-6 rounded-full bg-primary-subtle flex items-center justify-center flex-shrink-0 mt-0.5">
              <Target className="w-3 h-3 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-text-primary font-medium">{area.name || area.criterion}</p>
              <p className="text-xs text-text-tertiary mt-1">
                Потенциальный рост: +{area.potential_gain} балл{area.potential_gain > 1 ? 'а' : ''}
                {area.current_score !== undefined && ` (сейчас: ${area.current_score}/${area.max_score})`}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-text-tertiary" />
          </motion.div>
        ))}
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [progress, setProgress] = useState(null)
  const [heatmapData, setHeatmapData] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [achievements, setAchievements] = useState([])
  const [essays, setEssays] = useState([])

  useEffect(() => {
    const fetch = async () => {
      try {
        const [p, pr, h, f, a, e] = await Promise.all([
          fetch(`${API_BASE}/api/v1/user/profile`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/user/progress`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/analytics/heatmap`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/analytics/forecast`).then(r => r.json()).catch(() => null),
          fetch(`${API_BASE}/api/v1/user/achievements`).then(r => r.json()).catch(() => ({ achievements: [] })),
          fetch(`${API_BASE}/api/v1/user/history?limit=10`).then(r => r.json()).catch(() => ({ essays: [] })),
        ])
        setProfile(p)
        setProgress(pr)
        setHeatmapData(h)
        setForecast(f)
        setAchievements(a?.achievements || [])
        setEssays(e?.essays || [])
      } catch {} finally { setLoading(false) }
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
        <motion.div variants={fadeUp}>
          <h1 className="text-3xl font-bold text-text-primary">Привет, {profile?.name || 'Ученик'}</h1>
          <p className="text-text-tertiary mt-1">Продолжай подготовку — ты на правильном пути!</p>
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Всего проверок" value={profile?.total_checks || 0} icon={BookOpen} />
          <StatCard label="Средний балл" value={`${profile?.average_score?.toFixed(1) || '—'}/22`} icon={TrendingUp} />
          <StatCard label="Серия" value={`${profile?.streak || 0} дн.`} icon={Flame} trend={profile?.streak} />
          <StatCard label="Уровень" value={progress?.level || 1} icon={Trophy} />
        </motion.div>

        <motion.div variants={fadeUp}>
          <Card className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary-subtle flex items-center justify-center flex-shrink-0">
              <Star className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-text-primary">XP: {progress?.xp || 0}</span>
                <span className="text-xs font-mono text-text-tertiary">До следующего: {progress?.xp_to_next_level || 100} XP</span>
              </div>
              <ProgressBar value={progress?.xp || 0} max={progress?.xp_to_next_level || 100} className="h-2" />
            </div>
          </Card>
        </motion.div>

        <motion.div variants={fadeUp}>
          <ProgressChart data={progress?.progress_history || []} />
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Heatmap weeks={heatmapData?.weeks} criteria={heatmapData?.criteria} data={heatmapData?.data} />
          <AchievementsGrid achievements={achievements} />
        </motion.div>

        <motion.div variants={fadeUp}>
          <PersonalPlan focusAreas={forecast?.focus_areas} />
        </motion.div>

        <motion.div variants={fadeUp}>
          <RecentWorkTable essays={essays} />
        </motion.div>
      </div>
    </motion.div>
  )
}
