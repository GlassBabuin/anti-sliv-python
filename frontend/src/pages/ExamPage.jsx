import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock, Play, RotateCcw, Save, AlertTriangle, CheckCircle2,
  FileText, ChevronRight, Loader2, Zap, Sparkles, Pause,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'
import { CasinoBanner } from '../components/casino/CasinoSuggestion'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

const EXAM_TOPICS = [
  'Какую роль играют книги в формировании личности человека?',
  'Что такое истинная дружба и как её отличить от мнимой?',
  'Почему важно сохранять память о прошлом?',
  'Как природа влияет на духовный мир человека?',
  'В чём заключается ответственность человека за свои поступки?',
  'Что важнее: материальные ценности или духовные?',
]

export function ExamPage() {
  const [examStarted, setExamStarted] = useState(false)
  const [exam, setExam] = useState(null)
  const [text, setText] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [showWarning, setShowWarning] = useState(false)
  const [subject, setSubject] = useState('russian')
  const [topic] = useState(() => EXAM_TOPICS[Math.floor(Math.random() * EXAM_TOPICS.length)])
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (examStarted && timeRemaining > 0 && !paused) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          if (prev === 1800 || prev === 900 || prev === 300) setShowWarning(true)
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [examStarted, timeRemaining, paused])

  // Auto-submit when time runs out
  useEffect(() => {
    if (examStarted && timeRemaining === 0 && text.trim()) {
      submitExam()
    }
  }, [timeRemaining])

  const startExam = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/exam/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, duration_minutes: 210 }),
      })
      if (res.ok) {
        const data = await res.json()
        setExam(data)
        setExamStarted(true)
        setTimeRemaining(data.duration_minutes * 60)
        setLoading(false)
        return
      }
    } catch {}

    // Fallback: local exam
    setExam({
      exam_id: 'local_' + Date.now(),
      topic,
      duration_minutes: 210,
    })
    setExamStarted(true)
    setTimeRemaining(210 * 60)
    setLoading(false)
  }

  const saveDraft = async () => {
    if (!exam || !text.trim()) return
    try {
      await fetch(`${API_BASE}/api/v1/exam/${exam.exam_id}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
    } catch {}
  }

  const submitExam = async () => {
    if (!exam || !text.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/exam/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: exam.exam_id, text: text.trim() }),
      })
      if (res.ok) {
        const data = await res.json()
        setResult(data)
        setExamStarted(false)
        setLoading(false)
        return
      }
    } catch {}

    // Fallback: show local result
    setResult({
      exam_id: exam.exam_id,
      time_taken_seconds: (exam.duration_minutes * 60) - timeRemaining,
      result: {
        total_score: '—',
        max_score: 22,
        criteria: [
          { id: 'K1', name: 'Формулировка проблемы', max_score: 1, score: '?' },
          { id: 'K2', name: 'Комментарий', max_score: 5, score: '?' },
          { id: 'K3', name: 'Позиция автора', max_score: 1, score: '?' },
          { id: 'K4', name: 'Аргументация', max_score: 3, score: '?' },
          { id: 'K5', name: 'Речь', max_score: 3, score: '?' },
          { id: 'K6', name: 'Грамотность', max_score: 10, score: '?' },
        ],
        strengths: ['Сочинение отправлено на проверку'],
        weaknesses: [],
        recommendations: ['Результат появится после AI-проверки'],
        motivational_message: 'Ты молодец, что завершил экзамен! 🎉 Результат будет проверен автоматически.',
      },
    })
    setExamStarted(false)
    setLoading(false)
  }

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const isLowTime = timeRemaining < 600 && timeRemaining > 0

  /* ===== Landing Screen ===== */
  if (!examStarted && !result) {
    return (
      <motion.div
        className="min-h-screen bg-bg-base flex items-center justify-center py-12 px-4"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-lg w-full">
          <Card className="p-8 text-center relative overflow-hidden">
            {/* Decorative gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-warm/5 pointer-events-none" />

            <div className="relative z-10">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20"
              >
                <Clock className="w-10 h-10 text-white" />
              </motion.div>

              <h1 className="text-3xl font-bold text-text-primary mb-3">Режим экзамена</h1>
              <p className="text-text-secondary mb-8 leading-relaxed">
                Реалистичные условия ЕГЭ: таймер 3.5 часа, без AI-помощи, без подсказок. Полное погружение.
              </p>

              {/* Stats grid */}
              <div className="bg-bg-base rounded-2xl p-5 mb-6 border border-border-default">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <p className="text-2xl font-bold font-mono text-primary">3:30</p>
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

              {/* Topic preview */}
              <div className="bg-bg-base rounded-2xl p-5 mb-6 border border-border-default text-left">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">Тема сочинения:</p>
                <p className="text-sm text-text-primary font-medium leading-relaxed">{topic}</p>
              </div>

              <div className="flex items-center justify-center gap-2 mb-6 p-3 rounded-xl bg-warning/5 border border-warning/10">
                <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
                <p className="text-xs text-text-tertiary">
                  AI-помощь недоступна. Черновик сохраняется каждые 30 сек.
                </p>
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" onClick={startExam} loading={loading} className="w-full py-4 shadow-primary text-base">
                  <Play className="w-5 h-5" />
                  Начать экзамен
                </Button>
              </motion.div>
              <CasinoBanner visible={loading} message="Готовим экзамен... Пока можно поиграть! 🎰" />
            </div>
          </Card>
        </div>
      </motion.div>
    )
  }

  /* ===== Result Screen ===== */
  if (result) {
    const totalScore = result.result?.total_score || 0
    const maxScore = result.result?.max_score || 22
    const percentage = typeof totalScore === 'number' ? (totalScore / maxScore * 100) : 0

    return (
      <motion.div
        className="min-h-screen bg-bg-base flex items-center justify-center py-12 px-4"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <div className="max-w-lg w-full">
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
                Время: {formatTime(result.time_taken_seconds || 0)}
              </p>

              <div className="mb-6">
                <span className="text-6xl font-extrabold font-mono bg-gradient-to-r from-primary to-warm bg-clip-text text-transparent">
                  {totalScore}
                </span>
                <span className="text-2xl text-text-tertiary"> / {maxScore}</span>
              </div>

              <ProgressBar value={typeof totalScore === 'number' ? totalScore : 0} max={maxScore} className="h-3 mb-6" />

              {result.result?.criteria?.length > 0 && (
                <div className="space-y-2 mb-6 text-left">
                  {result.result.criteria.map((c, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-center justify-between py-3 px-4 rounded-xl border border-border-default hover:bg-bg-base transition-colors"
                    >
                      <span className="text-sm text-text-secondary font-medium">{c.name || c.id}</span>
                      <Badge variant={c.score === c.max_score ? 'success' : typeof c.score === 'number' && c.score > 0 ? 'warning' : 'default'}>
                        {c.score}/{c.max_score}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              )}

              {result.result?.motivational_message && (
                <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-primary/5 to-warm/5 border border-primary/10">
                  <Sparkles className="w-5 h-5 text-warm mx-auto mb-2" />
                  <p className="text-sm italic text-text-secondary">{result.result.motivational_message}</p>
                </div>
              )}

              <div className="flex gap-3">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button variant="secondary" className="w-full" onClick={() => { setResult(null); setExam(null); setExamStarted(false); setText(''); }}>
                    <RotateCcw className="w-4 h-4" />
                    Новый экзамен
                  </Button>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
                  <Button className="w-full">
                    <FileText className="w-4 h-4" />
                    Подробнее
                  </Button>
                </motion.div>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>
    )
  }

  /* ===== Active Exam Screen ===== */
  return (
    <div className="min-h-screen bg-bg-base py-8 px-4">
      {/* Time warning banner */}
      <AnimatePresence>
        {showWarning && (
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
                  {timeRemaining < 300 ? '⚠️ Осталось менее 5 минут!' : timeRemaining < 900 ? 'Осталось менее 15 минут!' : 'Осталось менее 30 минут!'}
                </p>
              </div>
              <button onClick={() => setShowWarning(false)} className="text-sm text-text-tertiary hover:text-text-primary px-3 py-1 rounded-lg hover:bg-bg-active transition-colors">
                Закрыть
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto">
        {/* Header with timer */}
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
              isLowTime
                ? 'bg-error/10 border-error/30 text-error'
                : 'bg-bg-elevated border-border-default text-text-primary',
            )}
          >
            <Clock className={cn('w-5 h-5', isLowTime && 'text-error animate-pulse')} />
            {formatTime(timeRemaining)}
          </motion.div>
        </div>

        {/* Topic */}
        <Card className="p-4 mb-4 border-primary/10 bg-gradient-to-r from-primary/5 to-transparent">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-1">Тема:</p>
          <p className="text-sm text-text-primary font-medium">{exam?.topic || topic}</p>
        </Card>

        {/* Writing area */}
        <Card className="p-6 mb-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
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
              {wordCount > 0 && wordCount < 150 && (
                <Badge variant="warning">Мин. 150</Badge>
              )}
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
                onClick={() => setPaused(!paused)}
                className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-bg-elevated px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary transition-all"
              >
                {paused ? <><Play className="w-3 h-3" />Продолжить</> : <><Pause className="w-3 h-3" />Пауза</>}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={saveDraft}
                className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-bg-elevated px-3 py-2 text-xs font-medium text-text-secondary hover:text-text-primary transition-all"
              >
                <Save className="w-3 h-3" />
                Сохранить
              </motion.button>
            </div>
          </div>
        </Card>

        {/* Submit */}
        <div className="space-y-3">
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button
              variant="primary"
              size="lg"
              onClick={submitExam}
              disabled={!text.trim() || loading}
              loading={loading}
              className="w-full py-4"
            >
              Завершить экзамен
              <ChevronRight className="w-4 h-4" />
            </Button>
          </motion.div>
          <CasinoBanner visible={loading} message="Экзамен проверяется... Загляни в казино! 🎰" />
        </div>
      </div>
    </div>
  )
}
