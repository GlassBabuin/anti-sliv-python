import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Clock, Play, RotateCcw, Save, AlertTriangle, CheckCircle2,
  FileText, ChevronRight, Loader2,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Textarea, Skeleton } from '../components/ui'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

/* ============================================
   Exam Page
   ============================================ */

export function ExamPage() {
  const [examStarted, setExamStarted] = useState(false)
  const [exam, setExam] = useState(null)
  const [text, setText] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [showWarning, setShowWarning] = useState(false)
  const [subject, setSubject] = useState('russian')

  useEffect(() => {
    if (examStarted && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            submitExam()
            return 0
          }
          if (prev === 1800 || prev === 900 || prev === 300) setShowWarning(true)
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [examStarted, timeRemaining])

  useEffect(() => {
    if (!examStarted || !exam) return
    const interval = setInterval(() => saveDraft(), 30000)
    return () => clearInterval(interval)
  }, [examStarted, exam])

  const startExam = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/exam/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, duration_minutes: 210 }),
      })
      const data = await res.json()
      setExam(data)
      setExamStarted(true)
      setTimeRemaining(data.duration_minutes * 60)
    } catch (err) {
      console.error('Failed to start exam:', err)
    } finally {
      setLoading(false)
    }
  }

  const saveDraft = async () => {
    if (!exam || !text.trim()) return
    try {
      await fetch(`${API_BASE}/api/v1/exam/${exam.exam_id}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
    } catch (err) {
      console.error('Failed to save draft:', err)
    }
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
      const data = await res.json()
      setResult(data)
      setExamStarted(false)
    } catch (err) {
      console.error('Failed to submit exam:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const isLowTime = timeRemaining < 600 && timeRemaining > 0

  /* Landing Screen */
  if (!examStarted && !result) {
    return (
      <motion.div className="min-h-screen bg-bg-base flex items-center justify-center py-12 px-4" variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="max-w-lg mx-auto p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent-subtle flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">Режим экзамена</h1>
          <p className="text-text-secondary mb-6 leading-relaxed">
            Реалистичные условия ЕГЭ: таймер 3.5 часа, без AI-помощи, без подсказок.
          </p>

          <div className="bg-bg-base rounded-lg p-4 mb-6 border border-border-default">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-text-tertiary mb-1">Длительность</p>
                <p className="text-text-primary font-mono font-semibold">3 ч 30 мин</p>
              </div>
              <div>
                <p className="text-text-tertiary mb-1">Минимум слов</p>
                <p className="text-text-primary font-mono font-semibold">150 слов</p>
              </div>
            </div>
          </div>

          <AlertTriangle className="w-5 h-5 text-warning mx-auto mb-2" />
          <p className="text-xs text-text-tertiary mb-6">
            Во время экзамена AI-помощь недоступна. Черновик сохраняется каждые 30 сек.
          </p>

          <Button size="lg" onClick={startExam} loading={loading} className="w-full">
            <Play className="w-4 h-4" />
            Начать экзамен
          </Button>
        </Card>
      </motion.div>
    )
  }

  /* Result Screen */
  if (result) {
    const totalScore = result.result?.total_score || 0
    const maxScore = result.result?.max_score || 22
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

    return (
      <motion.div className="min-h-screen bg-bg-base flex items-center justify-center py-12 px-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
        <Card className="max-w-lg mx-auto p-8 text-center">
          <CheckCircle2 className="w-16 h-16 text-score-perfect mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">Экзамен завершён!</h2>
          <p className="text-text-secondary mb-6">Время: {formatTime(result.time_taken_seconds || 0)}</p>

          <div className="text-6xl font-bold font-mono text-text-primary mb-2">
            {totalScore}<span className="text-2xl text-text-tertiary"> / {maxScore}</span>
          </div>
          <ProgressBar value={totalScore} max={maxScore} className="h-2 mb-6" />
          <p className="text-sm font-mono text-text-tertiary mb-6">{percentage.toFixed(1)}%</p>

          {result.result?.criteria?.length > 0 && (
            <div className="space-y-2 mb-6 text-left">
              {result.result.criteria.map((c, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border-default/30">
                  <span className="text-sm text-text-secondary">{c.name || c.id}</span>
                  <Badge variant={c.score === c.max_score ? 'success' : c.score > 0 ? 'warning' : 'error'}>
                    {c.score}/{c.max_score}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setResult(null); setExam(null); setExamStarted(false); setText(''); }}>
              <RotateCcw className="w-4 h-4" />
              Новый экзамен
            </Button>
            <Button className="flex-1">
              <FileText className="w-4 h-4" />
              К проверке
            </Button>
          </div>
        </Card>
      </motion.div>
    )
  }

  /* Active Exam Screen */
  return (
    <div className="min-h-screen bg-bg-base py-12 px-4">
      {showWarning && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="fixed top-0 left-0 right-0 z-50 bg-warning/10 border-b border-warning/20 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <p className="text-sm text-warning font-medium">
                {timeRemaining < 300 ? 'Осталось менее 5 минут!' : timeRemaining < 900 ? 'Осталось менее 15 минут!' : 'Осталось менее 30 минут!'}
              </p>
            </div>
            <button onClick={() => setShowWarning(false)} className="text-sm text-text-tertiary hover:text-text-primary">Закрыть</button>
          </div>
        </motion.div>
      )}

      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-text-primary">Экзамен</h1>
          <div className={cn('flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-lg', isLowTime ? 'bg-error/10 border-error/20 text-error' : 'bg-bg-elevated border-border-default text-text-primary')}>
            <Clock className={cn('w-5 h-5', isLowTime && 'text-error')} />
            {formatTime(timeRemaining)}
          </div>
        </div>

        <Card className="p-6 mb-6">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Начни писать сочинение..."
            className="min-h-[400px] border-0 bg-transparent resize-none text-base leading-relaxed"
          />
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-default">
            <div className="flex items-center gap-4 text-xs font-mono text-text-tertiary">
              <span>{text.length} символов</span>
              <span>{wordCount} слов</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={saveDraft}>
                <Save className="w-4 h-4" />
                Сохранить
              </Button>
              <Button variant="danger" size="sm" onClick={submitExam} disabled={!text.trim() || loading} loading={loading}>
                Завершить экзамен
              </Button>
            </div>
          </div>
        </Card>

        {wordCount > 0 && wordCount < 150 && (
          <div className="text-center">
            <Badge variant="warning">Минимум 150 слов (сейчас: {wordCount})</Badge>
          </div>
        )}
      </div>
    </div>
  )
}