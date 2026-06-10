import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Upload, Copy, Download, Search, MessageSquare,
  RotateCcw, CheckCircle2, XCircle, AlertTriangle, ChevronDown,
  Loader2, Camera, ImagePlus, Zap, Target, ArrowLeft,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Skeleton, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

const SUBJECTS = [
  { id: 'russian', name: 'Русский язык' },
  { id: 'literature', name: 'Литература' },
  { id: 'social_studies', name: 'Обществознание' },
]

/* ============================================
   Result Panel
   ============================================ */

export function ResultPanel({ result, onRecheck, onAskAI }) {
  if (!result) return null

  const totalScore = result.total_score || 0
  const maxScore = result.max_score || 22
  const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

  const getScoreBadge = (score, max) => {
    const pct = max > 0 ? score / max : 0
    if (pct === 1) return 'success'
    if (pct >= 0.5) return 'warning'
    return 'error'
  }

  const getScoreIcon = (score, max) => {
    const pct = max > 0 ? score / max : 0
    if (pct === 1) return CheckCircle2
    if (pct >= 0.5) return AlertTriangle
    return XCircle
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-full overflow-y-auto p-6 space-y-6"
    >
      {/* Score Header */}
      <Card accent className="p-6 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="text-5xl font-bold font-mono text-text-primary mb-2">
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
            >
              {totalScore}
            </motion.span>
            <span className="text-xl text-text-tertiary"> / {maxScore}</span>
          </div>
          <ProgressBar value={totalScore} max={maxScore} className="h-2 mb-2" />
          <p className="text-sm font-mono text-text-tertiary">{percentage.toFixed(1)}%</p>
        </div>
      </Card>

      {/* Criteria Table */}
      <Card className="p-6">
        <h3 className="text-base font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Target className="w-4 h-4 text-accent" />
          Критерии оценивания
        </h3>
        <div className="space-y-3">
          {(result.criteria || []).map((c) => {
            const Icon = getScoreIcon(c.score, c.max_score)
            const badgeVariant = getScoreBadge(c.score, c.max_score)
            const pct = c.max_score > 0 ? (c.score / c.max_score) * 100 : 100

            return (
              <div key={c.id} className="flex items-center gap-3 py-2 border-b border-border-default/50 last:border-0">
                <Icon className={cn('w-4 h-4 flex-shrink-0',
                  badgeVariant === 'success' ? 'text-score-perfect' :
                  badgeVariant === 'warning' ? 'text-score-warning' : 'text-score-bad'
                )} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-text-primary truncate">{c.name || c.id}</span>
                    <Badge variant={badgeVariant}>
                      {c.score}/{c.max_score}
                    </Badge>
                  </div>
                  <ProgressBar value={c.score} max={c.max_score} variant={badgeVariant} className="h-1" />
                  {c.comment && (
                    <p className="text-xs text-text-tertiary mt-1 truncate">{c.comment}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Strengths */}
      {result.strengths && result.strengths.length > 0 && (
        <Card className="p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-score-perfect" />
            Сильные стороны
          </h3>
          <div className="space-y-2">
            {result.strengths.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-score-perflex-shrink-0 mt-0.5" />
                <p className="text-sm text-text-secondary">{s}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recommendations */}
      {result.recommendations && result.recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-accent" />
            Рекомендации
          </h3>
          <div className="space-y-3">
            {result.recommendations.map((rec, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-6 h-6 rounded-full bg-accent-subtle flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-mono text-accent">{i + 1}</span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Errors */}
      {result.error_details && result.error_details.length > 0 && (
        <Card className="p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-score-warning" />
            Ошибки ({result.error_details.length})
          </h3>
          <div className="space-y-3">
            {result.error_details.map((err, i) => (
              <div key={i} className="p-3 rounded-lg bg-bg-base border border-border-default">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="error">{err.type}</Badge>
                  <span className="text-xs font-mono text-text-tertiary">{err.text}</span>
                </div>
                <p className="text-sm text-text-secondary">{err.explanation}</p>
                {err.correction && (
                  <p className="text-xs text-score-perfect mt-1">Исправление: {err.correction}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Motivational Message */}
      {result.motivational_message && (
        <Card glass className="p-4 text-center">
          <p className="text-sm text-text-secondary italic">"{result.motivational_message}"</p>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onRecheck}>
          <RotateCcw className="w-4 h-4" />
          Проверить ещё
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onAskAI}>
          <MessageSquare className="w-4 h-4" />
          Спросить AI
        </Button>
      </div>
    </motion.div>
  )
}

/* ============================================
   Checker Page
   ============================================ */

export function CheckerPage() {
  const [text, setText] = useState('')
  const [subject, setSubject] = useState('russian')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [charCount, setCharCount] = useState(0)
  const [wordCount, setWordCount] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [subjectOpen, setSubjectOpen] = useState(false)
  const textareaRef = useRef(null)

  const handleTextChange = (e) => {
    const val = e.target.value
    setText(val)
    setCharCount(val.length)
    setWordCount(val.trim() ? val.trim().split(/\s+/).length : 0)
  }

  const handleCheck = async () => {
    if (text.trim().length < 100) {
      setError('Минимум 100 символов для проверки.')
      return
    }

    setLoading(true)
    setError(null)
    setShowResult(true)

    try {
      const response = await fetch(`${API_BASE}/api/v1/essay/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), subject, essay_type: 'ege_27' }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.detail || 'Ошибка проверки')
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err.message)
      setShowResult(false)
    } finally {
      setLoading(false)
    }
  }

  const handleRecheck = () => {
    setResult(null)
    setShowResult(false)
    textareaRef.current?.focus()
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setText(text)
      setCharCount(text.length)
      setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0)
    } catch {
      setError('Не удалось прочитать буфер обмена')
    }
  }

  const isDisabled = loading || text.trim().length < 100

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Проверка сочинения</h1>
          <p className="text-text-secondary mt-2">Вставь текст — AI проверит по критериям ФИПИ</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-10rem)]">
          {/* Left Panel */}
          <div className="flex flex-col gap-4">
            {/* Subject Selector */}
            <Card className="p-4">
              <div className="relative">
                <button
                  onClick={() => setSubjectOpen(!subjectOpen)}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-bg-base border border-border-default text-sm text-text-primary hover:border-border-strong transition-colors"
                >
                  <span>{SUBJECTS.find(s => s.id === subject)?.name}</span>
                  <ChevronDown className={cn('w-4 h-4 text-text-tertiary transition-transform', subjectOpen && 'rotate-180')} />
                </button>
                {subjectOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-bg-floating border border-border-strong rounded-lg shadow-xl z-10 overflow-hidden">
                    {SUBJECTS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => { setSubject(s.id); setSubjectOpen(false) }}
                        className="w-full px-4 py-2.5 text-sm text-text-secondary hover:bg-bg-active hover:text-text-primary transition-colors text-left"
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Textarea */}
            <Card className="flex-1 flex flex-col p-4 relative">
              <Textarea
                ref={textareaRef}
                value={text}
                onChange={handleTextChange}
                placeholder="Вставь текст сочинения здесь..."
                className="flex-1 border-0 bg-transparent resize-none focus-visible:ring-0 p-0 text-base leading-relaxed"
                disabled={loading}
              />
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border-default">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-text-tertiary">{charCount} символов</span>
                  <span className="text-xs font-mono text-text-tertiary">{wordCount} слов</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handlePaste} className="p-2 rounded-lg border border-border-default bg-bg-elevated text-text-tertiary hover:text-text-primary hover:bg-bg-active transition-colors" aria-label="Вставить">
                    <Copy className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg border border-border-default bg-bg-elevated text-text-tertiary hover:text-text-primary hover:bg-bg-active transition-colors" aria-label="Фото">
                    <Camera className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg border border-border-default bg-bg-elevated text-text-tertiary hover:text-text-primary hover:bg-bg-active transition-colors" aria-label="Файл">
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>

            {/* Check Button */}
            <Button size="lg" onClick={handleCheck} disabled={isDisabled} loading={loading} className="w-full shadow-lg shadow-accent/20">
              {!loading && <Search className="w-4 h-4" />}
              {loading ? 'Проверяем...' : 'Проверить сочинение'}
            </Button>

            {error && (
              <div className="p-4 rounded-lg bg-error/10 border border-error/20 text-sm text-error">
                {error}
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="lg:block hidden">
            <AnimatePresence>
              {loading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col gap-4 p-4">
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Loader2 className="w-5 h-5 text-accent animate-spin" />
                      <span className="text-sm text-text-secondary">AI анализирует сочинение...</span>
                    </div>
                    <Skeleton className="h-4 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-1/2 mb-3" />
                    <Skeleton className="h-4 w-2/3" />
                  </Card>
                  <Card className="p-6 flex-1">
                    <Skeleton className="h-4 w-full mb-3" />
                    <Skeleton className="h-4 w-full mb-3" />
                    <Skeleton className="h-4 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-full mb-3" />
                    <Skeleton className="h-4 w-1/2" />
                  </Card>
                </motion.div>
              ) : result ? (
                <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={() => {}} />
              ) : (
                <Card className="h-full flex flex-col items-center justify-center p-12 text-center">
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-16 h-16 rounded-2xl bg-accent-subtle flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-accent" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-text-primary mb-2">Результат появится здесь</h3>
                  <p className="text-sm text-text-tertiary max-w-xs">
                    Вставь текст сочинения и нажми «Проверить» — AI разберёт его по всем критериям ФИПИ
                  </p>
                </Card>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Result */}
          {showResult && result && (
            <div className="lg:hidden fixed inset-0 z-50 bg-bg-base overflow-y-auto">
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-text-primary">Результат</h2>
                  <button onClick={() => setShowResult(false)} className="p-2 rounded-lg hover:bg-bg-active">
                    <ArrowLeft className="w-5 h-5 text-text-tertiary" />
                  </button>
                </div>
                <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={() => {}} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}