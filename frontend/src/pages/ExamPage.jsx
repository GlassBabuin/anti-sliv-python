import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock, Play, RotateCcw, Save, AlertTriangle, CheckCircle2,
  FileText, ChevronRight, Loader2, Zap, Sparkles, Pause,
  Target, BookOpen, Dices, RefreshCw, ArrowRight, Eye,
  Lightbulb, XCircle, MessageSquare,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'
import { CasinoBanner } from '../components/casino/CasinoSuggestion'
import { useExamStore } from '../stores/examStore'
import { useProgressStore } from '../stores/progressStore'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

/* ===== TOPIC BANK — categorized by difficulty and subject ===== */
const TOPIC_BANK = {
  russian: {
    easy: [
      'Какую роль играют книги в жизни человека?',
      'Почему важно ценить дружбу?',
      'Зачем человеку нужно образование?',
      'Почему важно помогать другим?',
      'Что такое счастье?',
      'Почему природа важна для человека?',
      'Какую роль играет семья в жизни человека?',
      'Почему нужно быть честным?',
    ],
    medium: [
      'Как природа влияет на духовный мир человека?',
      'В чём заключается истинная дружба?',
      'Почему важно сохранять память о прошлом?',
      'Что важнее: материальные или духовные ценности?',
      'Какую роль играет искусство в жизни общества?',
      'В чём разница между смелостью и безрассудством?',
      'Почему люди стремятся к справедливости?',
      'Как война влияет на человеческую судьбу?',
    ],
    hard: [
      'В чём заключается ответственность человека за свои поступки?',
      'Можно ли оправдать предательство ради спасения жизни?',
      'Как соотносятся свобода и ответственность?',
      'Всегда ли прогресс ведёт к благу человечества?',
      'Может ли один человек изменить общество?',
      'Что важнее: личное счастье или долг перед другими?',
      'Является ли милосердие проявлением слабости?',
      'В чём смысл самопожертвования?',
    ],
  },
  literature: {
    easy: [
      'Как образы природы помогают понять внутренний мир героя?',
      'Почему герои часто сталкиваются с выбором между добром и злом?',
    ],
    medium: [
      'Как изображение войны в литературе помогает понять её ужасы?',
      'В чём проявляется конфликт отцов и детей в русской литературе?',
    ],
    hard: [
      'Каково значение эпилога в романе «Преступление и наказание»?',
      'В чём трагедия Раскольникова как «лишнего человека»?',
    ],
  },
  social: {
    easy: [
      'Что такое социальная ответственность?',
      'Зачем обществу нужны законы?',
    ],
    medium: [
      'В чём различие между правовым государством и государством законности?',
      'Как социальные нормы регулируют поведение людей?',
    ],
    hard: [
      'Может ли гражданское общество контролировать государство?',
      'В чём специфика правового статуса личности в демократическом государстве?',
    ],
  },
  history: {
    easy: [
      'Почему важно изучать историю?',
      'Какие уроки можно извлечь из исторических событий?',
    ],
    medium: [
      'В чём причины социальных революций?',
      'Как исторические личности влияют на ход истории?',
    ],
    hard: [
      'Можно ли оправдать революционное насилие исторической необходимостью?',
      'В чём специфика модернизации России по сравнению с Западом?',
    ],
  },
}

const SUBJECT_LABELS = {
  russian: 'Русский язык',
  literature: 'Литература',
  social: 'Обществознание',
  history: 'История',
}

const DIFFICULTY_LABELS = {
  easy: { label: 'Базовый', color: 'text-score-perfect', bg: 'bg-success-subtle border-success/20' },
  medium: { label: 'Средний', color: 'text-score-warning', bg: 'bg-warning-subtle border-warning/20' },
  hard: { label: 'Сложный', color: 'text-error', bg: 'bg-error-subtle border-error/20' },
}

const DURATION_OPTIONS = [
  { minutes: 60, label: '1 час', desc: 'Тренировка' },
  { minutes: 120, label: '2 часа', desc: 'Половина экзамена' },
  { minutes: 210, label: '3.5 часа', desc: 'Полный экзамен' },
]

/* ===== Topic Selector Component ===== */
function TopicSelector({ subject, difficulty, topic, onTopicChange, onRandomize }) {
  const bank = TOPIC_BANK[subject] || TOPIC_BANK.russian
  const topics = bank[difficulty] || bank.medium

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">Тема сочинения:</p>
        <button
          onClick={onRandomize}
          className="flex items-center gap-1.5 text-xs text-primary hover:text-primary-hover transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Другая тема
        </button>
      </div>

      <div className="p-4 rounded-xl border border-primary/15 bg-gradient-to-r from-primary/5 to-transparent">
        <p className="text-sm text-text-primary font-medium leading-relaxed">{topic}</p>
      </div>

      {/* Alternative topics */}
      <div className="space-y-1.5">
        <p className="text-[10px] text-text-tertiary uppercase tracking-widest">Другие темы этого уровня:</p>
        {topics.filter(t => t !== topic).slice(0, 3).map((t, i) => (
          <button
            key={i}
            onClick={() => onTopicChange(t)}
            className="w-full text-left p-2.5 rounded-lg border border-border-default text-xs text-text-secondary hover:border-primary/30 hover:text-text-primary hover:bg-primary/[0.02] transition-all"
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ===== Result Screen ===== */
function ExamResultScreen({ result, onReset, onCheckDetails }) {
  const totalScore = typeof result?.result?.total_score === 'number' ? result.result.total_score : 0
  const maxScore = typeof result?.result?.max_score === 'number' ? result.result.max_score : 22
  const pct = maxScore > 0 ? Math.round(totalScore / maxScore * 100) : 0
  const criteria = result?.result?.criteria || []
  const motivational = result?.result?.motivational_message || ''
  const strengths = result?.result?.strengths || []
  const weaknesses = result?.result?.weaknesses || []
  const recommendations = result?.result?.recommendations || []

  const [showDetails, setShowDetails] = useState(false)

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
    >
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Score header */}
        <Card className="p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-transparent to-primary/5 pointer-events-none" />

          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, 360] }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-block mb-4"
            >
              <CheckCircle2 className="w-20 h-20 text-score-perfect" />
            </motion.div>

            <h2 className="text-3xl font-bold text-text-primary mb-2">Экзамен завершён! 🎉</h2>
            <p className="text-text-secondary mb-6">
              {result?.time_taken_seconds ? `Время: ${Math.round(result.time_taken_seconds / 60)} мин` : ''}
            </p>

            <div className="mb-6">
              <span className="text-6xl font-extrabold font-mono bg-gradient-to-r from-primary to-warm bg-clip-text text-transparent">
                {totalScore}
              </span>
              <span className="text-2xl text-text-tertiary"> / {maxScore}</span>
              <p className="text-sm text-text-tertiary mt-1">{pct}% от максимума</p>
            </div>

            <ProgressBar value={totalScore} max={maxScore} className="h-4 mb-2" />

            <Badge variant={pct >= 80 ? 'success' : pct >= 50 ? 'warning' : 'error'} className="mt-2 text-sm px-4 py-1.5">
              {pct >= 80 ? 'Отлично!' : pct >= 60 ? 'Хорошо' : pct >= 40 ? 'Неплохо' : 'Нужно подтянуть'}
            </Badge>
          </div>
        </Card>

        {/* Criteria breakdown */}
        {criteria.length > 0 && (
          <Card className="p-6">
            <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
              <Target className="w-4 h-4 text-primary" />
              Разбор по критериям
            </h3>
            <div className="space-y-2">
              {criteria.map((c, i) => {
                const cPct = c.max_score > 0 ? Math.round((c.score / c.max_score) * 100) : 0
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="p-3 rounded-xl border border-border-default"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-primary">{c.id}</span>
                        <span className="text-sm text-text-primary font-medium">{c.name}</span>
                      </div>
                      <Badge variant={c.score === c.max_score ? 'success' : c.score > 0 ? 'warning' : 'error'}>
                        {c.score}/{c.max_score}
                      </Badge>
                    </div>
                    <ProgressBar value={c.score} max={c.max_score} className="h-1.5 mb-1.5" />
                    {c.comment && (
                      <p className="text-[11px] text-text-secondary leading-relaxed">{c.comment}</p>
                    )}
                    {c.suggestion && (
                      <p className="text-[11px] text-primary mt-1 flex items-start gap-1">
                        <Lightbulb className="w-3 h-3 flex-shrink-0 mt-0.5" />
                        {c.suggestion}
                      </p>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </Card>
        )}

        {/* Strengths & Weaknesses */}
        {(strengths.length > 0 || weaknesses.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strengths.length > 0 && (
              <Card className="p-5 border-success/15">
                <h4 className="flex items-center gap-2 text-sm font-bold text-success mb-3">
                  <CheckCircle2 className="w-4 h-4" /> Сильные стороны
                </h4>
                <ul className="space-y-1.5">
                  {strengths.map((s, i) => (
                    <li key={i} className="text-xs text-text-secondary flex items-start gap-2">
                      <span className="text-success mt-0.5">•</span>{s}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {weaknesses.length > 0 && (
              <Card className="p-5 border-warning/15">
                <h4 className="flex items-center gap-2 text-sm font-bold text-warning mb-3">
                  <XCircle className="w-4 h-4" /> Над чем работать
                </h4>
                <ul className="space-y-1.5">
                  {weaknesses.map((w, i) => (
                    <li key={i} className="text-xs text-text-secondary flex items-start gap-2">
                      <span className="text-warning mt-0.5">•</span>{w}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <Card className="p-5">
            <h4 className="flex items-center gap-2 text-sm font-bold text-primary mb-3">
              <Sparkles className="w-4 h-4" /> Рекомендации
            </h4>
            <div className="space-y-2">
              {recommendations.map((r, i) => (
                <div key={i} className="p-3 rounded-xl bg-primary/5 border border-primary/10 text-xs text-text-secondary">
                  {r}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Motivational */}
        {motivational && (
          <Card className="p-5 bg-gradient-to-r from-primary/5 to-warm/5 border-primary/10">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-warm flex-shrink-0 mt-0.5" />
              <p className="text-sm italic text-text-secondary leading-relaxed">{motivational}</p>
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onReset}>
            <RotateCcw className="w-4 h-4" /> Новый экзамен
          </Button>
          <Link to="/checker" className="flex-1">
            <Button className="w-full">
              <FileText className="w-4 h-4" /> Проверить ещё
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

/* ===== Active Exam Screen ===== */
function ActiveExamScreen({ store, timeRemaining, setTimeRemaining }) {
  const text = store.text
  const paused = store.pausedRemaining !== null
  const isLowTime = timeRemaining < 600 && timeRemaining > 0
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const totalSeconds = store.duration || 210 * 60
  const elapsed = totalSeconds - timeRemaining
  const progressPct = totalSeconds > 0 ? Math.min(100, (elapsed / totalSeconds) * 100) : 0

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-bg-base py-8 px-4">
      {/* Warning */}
      <AnimatePresence>
        {store.showWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-0 left-0 right-0 z-50 bg-warning/10 border-b border-warning/20 backdrop-blur-md p-4"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: 3 }}>
                  <AlertTriangle className="w-5 h-5 text-warning" />
                </motion.div>
                <p className="text-sm text-warning font-semibold">
                  {timeRemaining < 300 ? '⚠️ Меньше 5 минут!' : timeRemaining < 900 ? 'Меньше 15 минут!' : 'Меньше 30 минут!'}
                </p>
              </div>
              <button onClick={() => store.setShowWarning(false)} className="text-sm text-text-tertiary hover:text-text-primary px-3 py-1 rounded-lg hover:bg-bg-active transition-colors">
                Закрыть
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto">
        {/* Timer bar */}
        <div className="h-1.5 bg-bg-active rounded-full overflow-hidden mb-6">
          <motion.div
            animate={{ width: `${progressPct}%` }}
            className={cn('h-full rounded-full transition-colors', isLowTime ? 'bg-error' : 'bg-gradient-primary')}
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-primary">
              <FileText className="w-4 h-4 text-white" />
            </div>
            Экзамен
          </h1>
          <motion.div
            animate={isLowTime ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-2xl border font-mono text-lg font-bold shadow-md',
              isLowTime ? 'bg-error/10 border-error/30 text-error' : 'bg-bg-elevated border-border-default text-text-primary',
            )}
          >
            <Clock className={cn('w-5 h-5', isLowTime && 'text-error animate-pulse')} />
            {formatTime(timeRemaining)}
          </motion.div>
        </div>

        {/* Topic */}
        <Card className="p-4 mb-4 border-primary/10 bg-gradient-to-r from-primary/5 to-transparent">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-1">Тема:</p>
          <p className="text-sm text-text-primary font-medium">{store.exam?.topic || store.topic}</p>
        </Card>

        {/* Writing area */}
        <Card className="p-6 mb-4">
          <Textarea
            value={text}
            onChange={(e) => store.setText(e.target.value)}
            placeholder="Начни писать сочинение..."
            className="min-h-[400px] border-0 bg-transparent resize-none text-base leading-relaxed focus-visible:ring-0"
          />
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-default">
            <div className="flex items-center gap-4">
              <span className="text-xs font-mono text-text-tertiary">{text.length} символов</span>
              <span className={cn(
                'text-xs font-mono',
                wordCount >= 150 ? 'text-score-perfect font-bold' : wordCount >= 100 ? 'text-score-warning' : 'text-text-tertiary',
              )}>
                {wordCount} слов
              </span>
              {wordCount > 0 && wordCount < 150 && <Badge variant="warning">Мин. 150</Badge>}
              {wordCount >= 150 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <Badge variant="success">✓ Достаточно</Badge>
                </motion.span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => paused ? store.resume() : store.pause()}
                className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-bg-elevated px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary transition-all"
              >
                {paused ? <><Play className="w-3 h-3" />Продолжить</> : <><Pause className="w-3 h-3" />Пауза</>}
              </motion.button>
            </div>
          </div>
        </Card>

        {/* Structure hints */}
        <Card className="p-4 mb-4">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-3 h-3" /> Структура сочинения ЕГЭ
          </p>
          <div className="grid grid-cols-5 gap-2">
            {[
              { n: '1', label: 'Проблема', words: '1-2 предл.' },
              { n: '2', label: 'Комментарий', words: '~150 слов' },
              { n: '3', label: 'Позиция автора', words: '1-2 предл.' },
              { n: '4', label: 'Своя позиция', words: '~70 слов' },
              { n: '5', label: 'Вывод', words: '1-2 предл.' },
            ].map((step) => (
              <div key={step.n} className="p-2.5 rounded-xl bg-bg-base/50 border border-border-default/50 text-center">
                <div className="w-6 h-6 rounded-lg bg-primary-subtle text-primary text-xs font-black flex items-center justify-center mx-auto mb-1">
                  {step.n}
                </div>
                <p className="text-[10px] font-semibold text-text-primary">{step.label}</p>
                <p className="text-[9px] text-text-tertiary mt-0.5">{step.words}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Submit */}
        <div className="space-y-3">
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button
              variant="primary"
              size="lg"
              onClick={() => store.submitExam()}
              disabled={!text.trim() || store.loading}
              loading={store.loading}
              className="w-full py-4"
            >
              Завершить экзамен
              <ChevronRight className="w-4 h-4" />
            </Button>
          </motion.div>
          <CasinoBanner visible={store.loading} message="Экзамен проверяется... Загляни в казино! 🎰" />
        </div>
      </div>
    </div>
  )
}

/* ===== MAIN PAGE ===== */
export function ExamPage() {
  const store = useExamStore()
  const progressStore = useProgressStore()
  const examStarted = store.examStarted
  const loading = store.loading
  const result = store.result

  const [subject, setSubject] = useState(store.subject || 'russian')
  const [difficulty, setDifficulty] = useState('medium')
  const [duration, setDuration] = useState(210)
  const [topic, setTopic] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(() => store.getTimeRemaining())

  // Initialize topic on mount
  useEffect(() => {
    if (!topic) {
      randomizeTopic()
    }
  }, [])

  // Update subject in store
  useEffect(() => {
    store.setSubject(subject)
  }, [subject])

  // Timer tick
  useEffect(() => {
    if (examStarted && store.pausedRemaining === null) {
      const tick = setInterval(() => {
        const remaining = store.getTimeRemaining()
        setTimeRemaining(remaining)
        if (remaining <= 0) {
          clearInterval(tick)
        }
        if (remaining === 1800 || remaining === 900 || remaining === 300) {
          store.setShowWarning(true)
        }
      }, 1000)
      return () => clearInterval(tick)
    }
  }, [examStarted, store.pausedRemaining, store])

  // Auto-submit when time runs out
  useEffect(() => {
    if (examStarted && timeRemaining <= 0 && store.text.trim()) {
      store.submitExam()
    }
  }, [timeRemaining])

  // Record result to progress store when exam finishes
  useEffect(() => {
    if (result && !result._recorded) {
      const totalScore = typeof result.result?.total_score === 'number' ? result.result.total_score : 0
      const maxScore = typeof result.result?.max_score === 'number' ? result.result.max_score : 22
      const criteria = result.result?.criteria || []
      progressStore.recordExam(totalScore, maxScore, result.time_taken_seconds || 0, store.exam?.topic || store.topic, criteria)
      result._recorded = true
    }
  }, [result])

  const randomizeTopic = () => {
    const bank = TOPIC_BANK[subject] || TOPIC_BANK.russian
    const topics = bank[difficulty] || bank.medium
    const newTopic = topics[Math.floor(Math.random() * topics.length)]
    setTopic(newTopic)
  }

  const startExam = () => {
    const finalTopic = topic || store.topic
    store.startExam(subject, difficulty, duration, finalTopic)
  }

  /* ===== Landing Screen ===== */
  if (!examStarted && !result) {
    return (
      <motion.div
        className="min-h-screen bg-bg-base py-12 px-4"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Hero */}
          <div className="text-center">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20"
            >
              <Clock className="w-10 h-10 text-white" />
            </motion.div>

            <h1 className="text-3xl font-bold text-text-primary mb-3">Режим экзамена</h1>
            <p className="text-text-secondary max-w-md mx-auto leading-relaxed">
              Реалистичные условия ЕГЭ: таймер, тема, AI-проверка по критериям ФИПИ.
              Выбери предмет, сложность и длительность.
            </p>
          </div>

          {/* Subject selection */}
          <Card className="p-5">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-3">Предмет:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SUBJECT_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setSubject(key); randomizeTopic() }}
                  className={cn(
                    'px-4 py-2.5 rounded-xl text-sm font-medium transition-all border',
                    subject === key
                      ? 'bg-gradient-primary text-white border-primary shadow-primary'
                      : 'bg-bg-elevated text-text-secondary border-border-default hover:border-primary/30 hover:text-text-primary',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Card>

          {/* Difficulty selection */}
          <Card className="p-5">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-3">Уровень сложности:</p>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(DIFFICULTY_LABELS).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => { setDifficulty(key); randomizeTopic() }}
                  className={cn(
                    'p-4 rounded-xl border-2 text-center transition-all',
                    difficulty === key
                      ? `${val.bg} border-current ${val.color}`
                      : 'border-border-default text-text-secondary hover:border-border-strong',
                  )}
                >
                  <Dices className="w-5 h-5 mx-auto mb-1.5" />
                  <p className={`text-sm font-bold ${difficulty === key ? val.color : ''}`}>{val.label}</p>
                  <p className="text-[10px] text-text-tertiary mt-0.5">
                    {key === 'easy' ? 'Простые темы' : key === 'medium' ? 'Стандартные' : 'Глубокие'}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {/* Duration selection */}
          <Card className="p-5">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-3">Длительность:</p>
            <div className="grid grid-cols-3 gap-3">
              {DURATION_OPTIONS.map(opt => (
                <button
                  key={opt.minutes}
                  onClick={() => setDuration(opt.minutes)}
                  className={cn(
                    'p-4 rounded-xl border-2 text-center transition-all',
                    duration === opt.minutes
                      ? 'bg-primary-subtle border-primary text-primary'
                      : 'border-border-default text-text-secondary hover:border-border-strong',
                  )}
                >
                  <p className="text-lg font-black font-mono">{opt.label}</p>
                  <p className="text-[10px] text-text-tertiary">{opt.desc}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Topic */}
          <Card className="p-5">
            <TopicSelector
              subject={subject}
              difficulty={difficulty}
              topic={topic || 'Загрузка...'}
              onTopicChange={setTopic}
              onRandomize={randomizeTopic}
            />
          </Card>

          {/* Quick stats */}
          <div className="bg-bg-base rounded-2xl p-5 border border-border-default">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                  <p className="text-2xl font-bold font-mono text-primary">{Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}</p>
                </motion.div>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wider mt-1">Длительность</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-primary">150+</p>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wider mt-1">Мин. слов</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-primary">22</p>
                <p className="text-[10px] text-text-tertiary uppercase tracking-wider mt-1">Макс. балл</p>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-warning/5 border border-warning/10">
            <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
            <p className="text-xs text-text-tertiary">AI-помощь недоступна. Черновик сохраняется автоматически.</p>
          </div>

          {/* Start button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button size="lg" onClick={startExam} loading={loading} className="w-full py-4 shadow-primary text-base">
              <Play className="w-5 h-5" />
              Начать экзамен
            </Button>
          </motion.div>

          <CasinoBanner visible={loading} message="Готовим экзамен... Пока можно поиграть! 🎰" />
        </div>
      </motion.div>
    )
  }

  /* ===== Result Screen ===== */
  if (result) {
    return (
      <ExamResultScreen
        result={result}
        onReset={() => {
          store.reset()
          randomizeTopic()
        }}
      />
    )
  }

  /* ===== Active Exam ===== */
  return (
    <ActiveExamScreen
      store={store}
      timeRemaining={timeRemaining}
      setTimeRemaining={setTimeRemaining}
    />
  )
}
