import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Flame, TrendingUp, Trophy, Award, BarChart3, Target,
  Clock, BookOpen, Star, ChevronRight, Zap,
  Sparkles, CheckCircle2, Lock, FileText, ArrowRight,
  Calendar, Hash, Eye, Trash2, X, User,
} from 'lucide-react'
import { Card, ProgressBar, Badge, StatCard, Button } from '../components/ui'
import { cn } from '../lib/utils.js'
import { useUIStore } from '../stores/uiStore'
import { useProgressStore, ACHIEVEMENTS_DEF, XP_PER_LEVEL, calcLevel, calcXpToNext } from '../stores/progressStore'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const iconMap = { CheckCircle2, BookOpen, Flame, TrendingUp, Zap, Star, Trophy, Award, Clock, Sparkles }

/* ============================================================
   SVG Progress Chart — now from real persisted data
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
          <span>Проверь первое сочинение — здесь появится график</span>
        </div>
      </Card>
    )
  }

  const maxVal = Math.max(...items.map(d => (d.max_score || 22)), 1)
  const h = 200
  const w = 100

  const pts = items.map((d, i) => {
    const x = items.length > 1 ? (i / (items.length - 1)) * w : w / 2
    const y = h - (((d.total_score || 0) / maxVal) * h)
    return { x, y, score: d.total_score || 0, date: d.date || '', maxScore: d.max_score || 22 }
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
        <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between">
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="text-[9px] font-mono text-text-tertiary w-5 text-right">
                {Math.round(maxVal * (1 - pct))}
              </span>
            </div>
          ))}
        </div>

        <div className="absolute left-6 right-0 top-0 flex flex-col justify-between pointer-events-none" style={{ height: h }}>
          {[0, 0.25, 0.5, 0.75, 1].map((_, i) => (
            <div key={i} className="border-t border-border-default/20" />
          ))}
        </div>

        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: h }} preserveAspectRatio="none">
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--warm)" />
            </linearGradient>
          </defs>
          <polygon points={area} fill="url(#areaFill)" />
          <polyline points={line} fill="none" stroke="url(#lineStroke)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--primary)" stroke="var(--bg-elevated)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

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
   Criteria Heatmap — from real criteriaStats
   ============================================================ */
function CriteriaHeatmap({ criteriaStats }) {
  const criteriaOrder = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10']
  const stats = criteriaStats || {}

  if (Object.keys(stats).length === 0) {
    return (
      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
          <Target className="w-4 h-4 text-primary" /> Карта критериев
        </h3>
        <div className="flex flex-col items-center justify-center h-40 text-text-tertiary text-sm gap-2">
          <Target className="w-8 h-8 opacity-30" />
          <span>Проверь сочинение — здесь будет аналитика</span>
        </div>
      </Card>
    )
  }

  const getRatio = (key) => {
    const s = stats[key]
    if (!s || s.count === 0) return -1
    return s.max > 0 ? s.total / s.max : 0
  }

  const getAvgScore = (key) => {
    const s = stats[key]
    if (!s || s.count === 0) return null
    return (s.total / s.count).toFixed(1)
  }

  const getAvgMax = (key) => {
    const s = stats[key]
    if (!s || s.count === 0) return null
    return (s.max / s.count).toFixed(1)
  }

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Target className="w-4 h-4 text-primary" /> Карта критериев
        <Badge variant="primary" className="ml-auto">{Object.keys(stats).length} критериев</Badge>
      </h3>

      <div className="space-y-2">
        {criteriaOrder.map(key => {
          const ratio = getRatio(key)
          const avgScore = getAvgScore(key)
          const avgMax = getAvgMax(key)
          const name = stats[key]?.name || key

          if (ratio < 0) {
            return (
              <div key={key} className="flex items-center gap-3 p-2 rounded-xl opacity-30">
                <span className="text-xs font-mono font-bold text-text-tertiary w-6">{key}</span>
                <span className="text-xs text-text-tertiary flex-1">{name}</span>
                <span className="text-[10px] text-text-tertiary">—</span>
              </div>
            )
          }

          const pct = Math.round(ratio * 100)
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-bg-base/50 transition-colors"
            >
              <span className="text-xs font-mono font-bold text-text-primary w-6">{key}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] text-text-secondary truncate">{name}</span>
                  <span className="text-[10px] font-mono text-text-tertiary ml-2">{avgScore}/{avgMax}</span>
                </div>
                <div className="h-1.5 bg-bg-active rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={cn(
                      'h-full rounded-full',
                      pct >= 80 ? 'bg-score-perfect' : pct >= 50 ? 'bg-score-warning' : 'bg-score-bad',
                    )}
                  />
                </div>
              </div>
              <Badge variant={pct >= 80 ? 'success' : pct >= 50 ? 'warning' : 'error'}>
                {pct}%
              </Badge>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}

/* ============================================================
   Achievements Grid
   ============================================================ */
function AchievementsGrid({ achievements }) {
  const list = Array.isArray(achievements) ? achievements : []
  const unlocked = list.filter(a => a.is_unlocked).length

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Trophy className="w-4 h-4 text-primary" />
        Достижения
        <Badge variant="primary" className="ml-auto">{unlocked}/{list.length}</Badge>
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {list.map((ach, i) => {
          const Icon = iconMap[ach.icon] || Star
          return (
            <motion.div
              key={ach.id || i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, type: 'spring', stiffness: 300 }}
            >
              <div className={cn(
                'p-4 text-center rounded-2xl border transition-all duration-300',
                ach.is_unlocked
                  ? 'bg-gradient-to-br from-primary/10 to-warm/10 border-primary/20 hover:-translate-y-1 hover:shadow-lg cursor-default'
                  : 'bg-bg-elevated border-border-default opacity-35',
              )}>
                <div className={cn(
                  'w-11 h-11 rounded-2xl mx-auto mb-2 flex items-center justify-center',
                  ach.is_unlocked ? 'bg-gradient-primary text-white shadow-md' : 'bg-bg-active text-text-tertiary',
                )}>
                  {ach.is_unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <p className="text-[11px] font-bold text-text-primary truncate">{ach.name}</p>
                <p className="text-[10px] font-mono text-primary mt-0.5">+{ach.xp} XP</p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </Card>
  )
}

/* ============================================================
   Focus Areas — from real criteriaStats
   ============================================================ */
function FocusAreas({ focusAreas }) {
  const list = Array.isArray(focusAreas) ? focusAreas : []

  return (
    <Card className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Zap className="w-4 h-4 text-primary" />
        Зоны роста
        {list.length > 0 && (
          <Badge variant="warm" className="ml-auto">+{list.reduce((s, a) => s + (a.potentialGain || 0), 0).toFixed(1)} баллов</Badge>
        )}
      </h3>
      {list.length === 0 ? (
        <p className="text-sm text-text-tertiary py-4 text-center">Проверь сочинение, чтобы получить рекомендации</p>
      ) : (
        <div className="space-y-3">
          {list.map((area, i) => (
            <motion.div
              key={area.id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 p-4 rounded-2xl bg-bg-base border border-border-default hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-md group-hover:shadow-lg transition-shadow">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary">{area.name || area.id}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[10px] font-mono text-text-tertiary">
                    Средний: {area.currentScore}/{area.maxScore}
                  </span>
                  <ProgressBar value={area.currentScore} max={area.maxScore} className="h-1.5 flex-1" />
                </div>
              </div>
              <div className="flex-shrink-0">
                <Badge variant="success">+{area.potentialGain}</Badge>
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
   Recent Checks History
   ============================================================ */
function RecentHistory({ checkHistory, examHistory }) {
  const [tab, setTab] = useState('checks')
  const checks = Array.isArray(checkHistory) ? checkHistory : []
  const exams = Array.isArray(examHistory) ? examHistory : []

  const data = tab === 'checks' ? checks : exams

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex gap-1 p-1 rounded-xl bg-bg-base border border-border-default">
          {[
            { id: 'checks', label: 'Проверки', icon: FileText, count: checks.length },
            { id: 'exams', label: 'Экзамены', icon: Clock, count: exams.length },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                tab === t.id
                  ? 'bg-bg-active text-text-primary border border-border-default'
                  : 'text-text-tertiary hover:text-text-secondary',
              )}
            >
              <t.icon className="w-3 h-3" />
              {t.label}
              <span className="font-mono text-text-tertiary">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-sm text-text-tertiary py-6 text-center">
          {tab === 'checks' ? 'Пока нет проверок' : 'Пока нет экзаменов'}
        </p>
      ) : (
        <div className="space-y-2">
          {data.slice(0, 10).map((item, i) => (
            <motion.div
              key={item.id || i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4 p-3 rounded-xl border border-border-default hover:border-primary/20 hover:bg-primary/[0.02] transition-all"
            >
              <div className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0',
                tab === 'checks' ? 'bg-primary-subtle' : 'bg-warm-subtle',
              )}>
                {tab === 'checks'
                  ? <FileText className="w-4 h-4 text-primary" />
                  : <Clock className="w-4 h-4 text-warm" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text-primary font-medium truncate">
                  {item.topic || (tab === 'checks' ? 'Сочинение' : 'Экзамен')}
                </p>
                <p className="text-[10px] font-mono text-text-tertiary">
                  {item.date ? new Date(item.date).toLocaleDateString('ru-RU') : ''}
                  {item.timeTaken ? ` • ${Math.round(item.timeTaken / 60)} мин` : ''}
                </p>
              </div>
              <Badge variant={
                (item.score || 0) >= (item.maxScore || 22) * 0.8 ? 'success'
                  : (item.score || 0) >= (item.maxScore || 22) * 0.5 ? 'warning' : 'error'
              }>
                {item.score ?? '—'}/{item.maxScore || 22}
              </Badge>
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
  const progress = useProgressStore()

  // All data from persisted store
  const totalChecks = progress.totalChecks
  const examCount = progress.examCount
  const totalXP = progress.totalXP
  const bestScore = progress.bestScore
  const avgScore = progress.avgScore
  const streak = progress.streak
  const level = calcLevel(totalXP)
  const xpInLevel = totalXP % XP_PER_LEVEL
  const xpToNext = XP_PER_LEVEL
  const checkHistory = progress.checkHistory
  const examHistory = progress.examHistory
  const criteriaStats = progress.criteriaStats
  const achievements = progress.getAchievements()
  const focusAreas = progress.getFocusAreas()
  const progressData = progress.getProgressData()
  const displayName = userName || 'ученик'

  const hasActivity = totalChecks > 0 || examCount > 0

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
          <p className="text-text-tertiary mt-1">
            {!hasActivity
              ? 'Начни первую проверку — здесь появится твой прогресс!'
              : `Уровень ${level} • ${totalXP} XP • ${totalChecks} проверок`
            }
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Проверок" value={totalChecks} icon={FileText} />
          <StatCard label="Средний балл" value={avgScore > 0 ? `${avgScore}/22` : '—'} icon={TrendingUp} />
          <StatCard label="Серия" value={`${streak} дн.`} icon={Flame} trend={streak > 0 ? streak : null} />
          <StatCard label="Лучший результат" value={bestScore > 0 ? `${bestScore}/22` : '—'} icon={Trophy} />
        </motion.div>

        {/* XP bar + Level */}
        <motion.div variants={fadeUp}>
          <Card className="p-5 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="relative flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-primary"
              >
                <div className="text-center">
                  <Star className="w-5 h-5 text-white mx-auto" />
                  <span className="text-[9px] font-black text-white/80">{level}</span>
                </div>
              </motion.div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-text-primary">{totalXP} XP</span>
                  <span className="text-xs font-mono text-text-tertiary">
                    До уровня {level + 1}: {xpToNext - xpInLevel} XP
                  </span>
                </div>
                <ProgressBar value={xpInLevel} max={xpToNext} className="h-3" />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Chart */}
        <motion.div variants={fadeUp}>
          <ProgressChart data={progressData} />
        </motion.div>

        {/* Criteria + Achievements */}
        <motion.div variants={fadeUp} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CriteriaHeatmap criteriaStats={criteriaStats} />
          <AchievementsGrid achievements={achievements} />
        </motion.div>

        {/* Focus areas */}
        <motion.div variants={fadeUp}>
          <FocusAreas focusAreas={focusAreas} />
        </motion.div>

        {/* Recent history */}
        <motion.div variants={fadeUp}>
          <RecentHistory checkHistory={checkHistory} examHistory={examHistory} />
        </motion.div>

        {/* CTA for first time */}
        {!hasActivity && (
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
                <Link to="/exam">
                  <Button size="lg" variant="secondary">
                    Открыть экзамен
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
