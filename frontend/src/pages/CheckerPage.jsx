import React, { useMemo, useRef, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowLeft, Camera, CheckCircle2, ChevronDown,
  Copy, FileText, Loader2, MessageSquare, RotateCcw, Search,
  Target, Upload, XCircle, Zap, Sparkles, X, PartyPopper, TrendingDown,
} from 'lucide-react'

import { Badge, Button, Card, ProgressBar, Skeleton, Textarea } from '../components/ui'
import { PhotoUploader } from '../components/ui/PhotoUploader'
import { cn } from '../lib/utils.js'
import { useUIStore } from '../stores/uiStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

const SUBJECTS = [
  { id: 'russian', name: 'Русский язык', essayTypes: [{ id: 'ege_27', name: 'ЕГЭ, задание 27' }, { id: 'practice', name: 'Практика по ФИПИ' }], topicPlaceholder: 'Например: Ответственность человека за собственные поступки' },
  { id: 'literature', name: 'Литература', essayTypes: [{ id: 'ege_literature', name: 'ЕГЭ по литературе' }, { id: 'comparative_essay', name: 'Сравнительное сочинение' }], topicPlaceholder: 'Например: Конфликт долга и чувства' },
  { id: 'social_studies', name: 'Обществознание', essayTypes: [{ id: 'ege_social', name: 'Мини-сочинение ЕГЭ' }, { id: 'argumentative', name: 'Аргументированное эссе' }], topicPlaceholder: 'Например: Свобода и ответственность' },
  { id: 'history', name: 'История', essayTypes: [{ id: 'ege_history', name: 'Историческое сочинение' }, { id: 'analysis', name: 'Анализ темы' }], topicPlaceholder: 'Например: Роль личности в истории' },
  { id: 'english', name: 'Английский язык', essayTypes: [{ id: 'ege_english', name: 'Essay / Opinion' }, { id: 'formal_essay', name: 'Formal essay' }], topicPlaceholder: 'For example: Technology and communication' },
]

const getSubjectConfig = (id) => SUBJECTS.find(s => s.id === id) || SUBJECTS[0]

function CriterionCard({ criterion }) {
  const [expanded, setExpanded] = useState(false)
  const ratio = criterion.max_score > 0 ? criterion.score / criterion.max_score : 0
  const variant = ratio === 1 ? 'success' : ratio >= 0.5 ? 'warning' : 'error'
  const Icon = ratio === 1 ? CheckCircle2 : ratio >= 0.5 ? AlertTriangle : XCircle

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'rounded-2xl border p-4 cursor-pointer transition-all duration-300',
        'hover:shadow-md active:scale-[0.99]',
        variant === 'success' && 'border-success/20 bg-success/[0.03] hover:border-success/40',
        variant === 'warning' && 'border-warning/20 bg-warning/[0.03] hover:border-warning/40',
        variant === 'error' && 'border-error/20 bg-error/[0.03] hover:border-error/40',
      )}
    >
      <div className="flex items-start gap-3">
        <div>
          <Icon className={cn('mt-0.5 w-5 h-5 flex-shrink-0',
            variant === 'success' && 'text-score-perfect',
            variant === 'warning' && 'text-score-warning',
            variant === 'error' && 'text-score-bad',
          )} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-text-primary">{criterion.name || criterion.id}</p>
            <Badge variant={variant}>{criterion.score}/{criterion.max_score}</Badge>
          </div>
          <ProgressBar value={criterion.score} max={criterion.max_score} variant={variant} className="h-2" />
          {criterion.comment && (
            <p className="text-sm text-text-secondary leading-relaxed">
              {criterion.comment}
            </p>
          )}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 pt-1">
                  {criterion.quote && (
                    <div className="rounded-xl border border-border-default bg-bg-elevated px-3 py-2">
                      <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Фрагмент</p>
                      <p className="text-sm text-text-primary leading-relaxed italic">«{criterion.quote}»</p>
                    </div>
                  )}
                  {criterion.suggestion && (
                    <div className="rounded-xl border border-primary/15 bg-primary/5 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-widest text-primary mb-1">💡 Как улучшить</p>
                      <p className="text-sm text-text-secondary leading-relaxed">{criterion.suggestion}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!expanded && (criterion.quote || criterion.suggestion) && (
            <p className="text-[10px] text-text-tertiary">Нажми для подробностей ↓</p>
          )}
        </div>
      </div>
    </div>
  )
}

/* ================================================================
   Score Reveal Overlay — fullscreen GOOD/BAD reveal after check
   ================================================================ */
function ScoreRevealOverlay({ score, maxScore, onClose }) {
  const isGood = score >= 15
  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
  const [visible, setVisible] = useState(true)

  // Auto-dismiss after 5s
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  const handleClose = () => setVisible(false)

  // Confetti particles for GOOD result
  const confettiColors = ['#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EF4444', '#EC4899']
  const confetti = isGood ? Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2 + Math.random() * 2,
    size: 4 + Math.random() * 8,
    color: confettiColors[i % confettiColors.length],
    rotation: Math.random() * 360,
  })) : []

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          onClick={handleClose}
        >
          {/* Backdrop */}
          <div className={cn(
            "absolute inset-0 backdrop-blur-md",
            isGood ? "bg-emerald-900/30" : "bg-red-900/30",
          )} />

          {/* Confetti (GOOD only) */}
          {isGood && confetti.map(p => (
            <motion.div
              key={p.id}
              className="absolute rounded-sm"
              style={{
                left: `${p.x}%`,
                top: -20,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                rotate: p.rotation,
              }}
              initial={{ y: -20, opacity: 1, scale: 0 }}
              animate={{
                y: window.innerHeight + 40,
                opacity: [0, 1, 1, 0],
                scale: [0, 1, 1, 0.5],
                rotate: p.rotation + 720,
                x: [0, (Math.random() - 0.5) * 200],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: 'easeOut',
              }}
            />
          ))}

          {/* Card */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 30 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "relative z-10 rounded-3xl overflow-hidden shadow-2xl",
              "border-2 max-w-sm w-full",
              isGood
                ? "border-emerald-400/40 shadow-emerald-500/20"
                : "border-red-400/40 shadow-red-500/20",
            )}
          >
            {/* Image */}
            <div className="relative w-full aspect-[4/3] overflow-hidden">
              <img
                src={isGood ? '/GOOD.jpg' : '/BAD.jpg'}
                alt={isGood ? 'Отличный результат!' : 'Есть над чем работать'}
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay */}
              <div className={cn(
                "absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent",
              )} />

              {/* Close button */}
              <button
                onClick={handleClose}
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm text-white/80 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Score badge on image */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.3 }}
                className={cn(
                  "absolute top-3 left-3 flex items-center gap-2 rounded-2xl px-4 py-2 backdrop-blur-md shadow-lg",
                  isGood
                    ? "bg-emerald-500/30 border border-emerald-400/40"
                    : "bg-red-500/30 border border-red-400/40",
                )}
              >
                <span className="text-2xl font-extrabold font-mono text-white">
                  {score}
                </span>
                <span className="text-sm text-white/70 font-medium">
                  / {maxScore}
                </span>
              </motion.div>
            </div>

            {/* Text content */}
            <div className={cn(
              "px-6 py-5 text-center",
              isGood ? "bg-emerald-950/50" : "bg-red-950/50",
            )}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-center gap-2 mb-2"
              >
                {isGood ? (
                  <>
                    <PartyPopper className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-lg font-bold text-emerald-300">ОТЛИЧНЫЙ РЕЗУЛЬТАТ!</h3>
                    <PartyPopper className="w-5 h-5 text-emerald-400" />
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-5 h-5 text-red-400" />
                    <h3 className="text-lg font-bold text-red-300">ЕСТЬ НАД ЧЕМ РАБОТАТЬ</h3>
                  </>
                )}
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-sm text-white/60 mb-4"
              >
                {isGood
                  ? `${pct}% — ты в числе лучших! Продолжай в том же духе 🔥`
                  : `${pct}% — не сдавайся! Каждая ошибка — шаг к успеху. Попробуй ещё раз 💪`
                }
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={handleClose}
                className={cn(
                  "rounded-xl px-6 py-2.5 text-sm font-semibold transition-all active:scale-95",
                  isGood
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
                    : "bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30",
                )}
              >
                Смотреть подробности →
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ResultPanel({ result, onRecheck, onAskAI }) {
  if (!result) return null
  const total = result.total_score || 0
  const max = result.max_score || 22
  const pct = max > 0 ? (total / max * 100) : 0

  const grade = pct >= 80 ? 'Отлично' : pct >= 60 ? 'Хорошо' : pct >= 40 ? 'Неплохо' : 'Есть над чем работать'
  const gradeColor = pct >= 80 ? 'text-score-perfect' : pct >= 60 ? 'text-score-warning' : pct >= 40 ? 'text-warning' : 'text-error'

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="p-6 space-y-5"
    >
      {/* Score header */}
      <Card gradient className="p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-warm/5" />
        <div className="relative z-10">
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
          >
            <span className="text-6xl font-extrabold font-mono bg-gradient-to-r from-primary to-warm bg-clip-text text-transparent">
              {total}
            </span>
            <span className="text-2xl text-text-tertiary"> / {max}</span>
          </motion.div>
          <p className={cn('text-lg font-bold mt-2', gradeColor)}>{grade}</p>
          <ProgressBar value={total} max={max} className="h-3 mt-4" />
          <p className="text-sm font-mono text-text-tertiary mt-2">{pct.toFixed(1)}%</p>
        </div>
      </Card>

      {/* Criteria */}
      <Card className="p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
          <Target className="w-4 h-4 text-primary" />
          Критерии оценивания
        </h3>
        <div className="space-y-3">
          {(result.criteria || []).map(c => <CriterionCard key={c.id} criterion={c} />)}
        </div>
      </Card>

      {/* Strengths */}
      {result.strengths?.length > 0 && (
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
            <CheckCircle2 className="w-4 h-4 text-score-perfect" />
            Сильные стороны
          </h3>
          <div className="space-y-2">
            {result.strengths.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2 p-2 rounded-xl hover:bg-success/5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 text-score-perfect flex-shrink-0 mt-0.5" />
                <p className="text-sm text-text-secondary">{s}</p>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {/* Weaknesses */}
      {result.weaknesses?.length > 0 && (
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
            <AlertTriangle className="w-4 h-4 text-score-warning" />
            Зоны роста
          </h3>
          <div className="space-y-2">
            {result.weaknesses.map((w, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="text-sm text-text-secondary p-2 rounded-xl hover:bg-warning/5 transition-colors"
              >
                {w}
              </motion.p>
            ))}
          </div>
        </Card>
      )}

      {/* Recommendations */}
      {result.recommendations?.length > 0 && (
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
            <Zap className="w-4 h-4 text-warm" />
            Рекомендации
          </h3>
          <div className="space-y-3">
            {result.recommendations.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 p-3 rounded-xl border border-border-default hover:border-primary/20 hover:bg-primary/[0.02] transition-all"
              >
                <div className="w-7 h-7 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0 shadow-md">
                  <span className="text-xs font-bold font-mono text-white">{i + 1}</span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{r}</p>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {/* Errors */}
      {result.error_details?.length > 0 && (
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
            <AlertTriangle className="w-4 h-4 text-score-warning" />
            Ошибки ({result.error_details.length})
          </h3>
          <div className="space-y-3">
            {result.error_details.map((e, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl border border-error/20 bg-error/[0.03] p-4 hover:border-error/30 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="error">{e.type}</Badge>
                  <span className="text-xs font-mono text-text-tertiary">{e.text}</span>
                </div>
                <p className="text-sm text-text-secondary">{e.explanation}</p>
                {e.correction && (
                  <div className="mt-2 p-2 rounded-lg bg-success/5 border border-success/20">
                    <p className="text-sm text-score-perfect">✅ {e.correction}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {/* Motivational */}
      {result.motivational_message && (
        <Card gradient className="p-5 text-center">
          <Sparkles className="w-5 h-5 text-warm mx-auto mb-2" />
          <p className="text-sm italic text-text-secondary">{result.motivational_message}</p>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3 pb-4">
        <Button variant="secondary" className="flex-1" onClick={onRecheck}>
          <RotateCcw className="w-4 h-4" />
          Проверить ещё
        </Button>
        <Button className="flex-1" onClick={onAskAI}>
          <MessageSquare className="w-4 h-4" />
          Спросить AI
        </Button>
      </div>
    </motion.div>
  )
}

export function CheckerPage() {
  const [text, setText] = useState('')
  const [subject, setSubject] = useState('russian')
  const [essayType, setEssayType] = useState('ege_27')
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [charCount, setCharCount] = useState(0)
  const [wordCount, setWordCount] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [subjectOpen, setSubjectOpen] = useState(false)
  const [essayTypeOpen, setEssayTypeOpen] = useState(false)
  const [photoMode, setPhotoMode] = useState(false)
  const [showReveal, setShowReveal] = useState(false)
  const textareaRef = useRef(null)

  const subjectConfig = useMemo(() => getSubjectConfig(subject), [subject])
  const currentEssayType = subjectConfig.essayTypes.find(t => t.id === essayType) || subjectConfig.essayTypes[0]

  // When OCR recognizes text, fill textarea and auto-check
  const handlePhotoReady = async (ocrText, ocrData) => {
    setText(ocrText)
    setCharCount(ocrText.length)
    setWordCount(ocrText.trim() ? ocrText.trim().split(/\s+/).length : 0)
    setPhotoMode(false)

    // If OCR included full check result, show it directly
    if (ocrData?.result) {
      setResult(ocrData.result)
      setShowResult(true)
      setShowReveal(true)
    }
  }

  const handleTextChange = (e) => {
    const v = e.target.value
    setText(v)
    setCharCount(v.length)
    setWordCount(v.trim() ? v.trim().split(/\s+/).length : 0)
  }

  const handleSubjectSelect = (id) => {
    const cfg = getSubjectConfig(id)
    setSubject(id)
    setEssayType(cfg.essayTypes[0].id)
    setSubjectOpen(false)
    setEssayTypeOpen(false)
  }

  const handleCheck = async () => {
    if (text.trim().length < 100) { setError('Минимум 100 символов для проверки.'); return }
    setLoading(true)
    setError(null)
    setShowResult(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/essay/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), subject, essay_type: essayType, topic: topic.trim() }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.detail || 'Ошибка проверки')
      }
      const data = await res.json()
      setResult(data)
      setShowReveal(true)
    } catch (e) {
      setError(e.message)
      setShowResult(false)
    } finally {
      setLoading(false)
    }
  }

  const handleRecheck = () => { setResult(null); setShowResult(false); setShowReveal(false); textareaRef.current?.focus() }

  const handlePaste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      setText(t); setCharCount(t.length); setWordCount(t.trim() ? t.trim().split(/\s+/).length : 0)
    } catch { setError('Не удалось прочитать буфер обмена') }
  }

  const openChat = useUIStore((s) => s.openChat)

  const isDisabled = loading || text.trim().length < 100

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Score Reveal Overlay */}
      {showReveal && result && (
        <ScoreRevealOverlay
          score={result.total_score || 0}
          maxScore={result.max_score || 22}
          onClose={() => setShowReveal(false)}
        />
      )}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary">
              <Search className="w-5 h-5 text-white" />
            </div>
            Проверка сочинения
          </h1>
          <p className="mt-2 text-text-secondary">Укажи предмет и тип работы — AI проверит по подходящим критериям.</p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          {/* Left — Input */}
          <div className="flex flex-col gap-4">
            <Card className="p-5 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Subject dropdown */}
                <div className="relative">
                  <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Предмет</p>
                  <button
                    onClick={() => setSubjectOpen(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-border-default bg-bg-base px-4 py-3 text-sm font-medium text-text-primary transition-all hover:border-primary/30 hover:shadow-sm active:scale-[0.99]"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-lg">{subject === 'russian' ? '🇷🇺' : subject === 'literature' ? '📚' : subject === 'social_studies' ? '⚖️' : subject === 'history' ? '🏛️' : '🇬🇧'}</span>
                      {subjectConfig.name}
                    </span>
                    <ChevronDown className={cn('w-4 h-4 text-text-tertiary transition-transform duration-200', subjectOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {subjectOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -5, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border-strong bg-bg-floating shadow-xl"
                      >
                        {SUBJECTS.map(s => (
                          <button key={s.id} onClick={() => handleSubjectSelect(s.id)}
                            className={cn(
                              'w-full px-4 py-3 text-left text-sm transition-colors hover:bg-primary/5',
                              s.id === subject ? 'text-primary font-semibold bg-primary/5' : 'text-text-secondary hover:text-text-primary',
                            )}
                          >
                            {s.name}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {/* Type dropdown */}
                <div className="relative">
                  <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Тип работы</p>
                  <button
                    onClick={() => setEssayTypeOpen(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-border-default bg-bg-base px-4 py-3 text-sm font-medium text-text-primary transition-all hover:border-primary/30 hover:shadow-sm active:scale-[0.99]"
                  >
                    {currentEssayType.name}
                    <ChevronDown className={cn('w-4 h-4 text-text-tertiary transition-transform duration-200', essayTypeOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {essayTypeOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -5, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border-strong bg-bg-floating shadow-xl"
                      >
                        {subjectConfig.essayTypes.map(t => (
                          <button key={t.id} onClick={() => { setEssayType(t.id); setEssayTypeOpen(false) }}
                            className={cn(
                              'w-full px-4 py-3 text-left text-sm transition-colors hover:bg-primary/5',
                              t.id === essayType ? 'text-primary font-semibold bg-primary/5' : 'text-text-secondary hover:text-text-primary',
                            )}
                          >
                            {t.name}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              {/* Topic */}
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Тема сочинения</p>
                <input
                  value={topic} onChange={e => setTopic(e.target.value)}
                  placeholder={subjectConfig.topicPlaceholder}
                  className="w-full rounded-xl border border-border-default bg-bg-base px-4 py-3 text-sm text-text-primary placeholder:text-text-tertiary transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10 hover:border-border-strong"
                />
              </div>
            </Card>

            {/* Text input / Photo upload tabs */}
            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setPhotoMode(false)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  !photoMode
                    ? 'bg-gradient-primary text-white shadow-primary'
                    : 'bg-bg-elevated border border-border-default text-text-secondary hover:text-text-primary',
                )}
              >
                <FileText className="w-4 h-4" />
                Текст
              </button>
              <button
                onClick={() => setPhotoMode(true)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  photoMode
                    ? 'bg-gradient-warm text-white shadow-md'
                    : 'bg-bg-elevated border border-border-default text-text-secondary hover:text-text-primary',
                )}
              >
                <Camera className="w-4 h-4" />
                По фото
              </button>
              {photoMode && (
                <Badge variant="warm" className="ml-auto self-center">до 3 стр.</Badge>
              )}
            </div>

            {!photoMode ? (
              /* Text input mode */
              <Card className="relative flex flex-1 flex-col p-4">
                <Textarea
                  ref={textareaRef}
                  value={text}
                  onChange={handleTextChange}
                  placeholder="Вставь текст сочинения здесь..."
                  className="flex-1 resize-none border-0 bg-transparent p-0 text-base leading-relaxed focus-visible:ring-0"
                  disabled={loading}
                />
                <div className="mt-4 flex items-center justify-between border-t border-border-default pt-3">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono text-text-tertiary">{charCount} символов</span>
                    <span className="text-xs font-mono text-text-tertiary">{wordCount} слов</span>
                    {wordCount > 0 && wordCount < 150 && (
                      <Badge variant="warning">Мин. 150 слов</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handlePaste} className="rounded-xl border border-border-default bg-bg-elevated p-2.5 text-text-tertiary hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all active:scale-95" aria-label="Вставить">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ) : (
              /* Photo upload mode */
              <PhotoUploader onTextReady={handlePhotoReady} disabled={loading} />
            )}

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button size="lg" onClick={handleCheck} disabled={isDisabled} loading={loading} className="w-full shadow-primary text-base py-4">
                {!loading && <Search className="w-5 h-5" />}
                {loading ? 'AI анализирует...' : 'Проверить сочинение'}
              </Button>
            </motion.div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-error/20 bg-error/5 p-4 text-sm text-error flex items-start gap-3"
              >
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Ошибка проверки</p>
                  <p className="mt-1 text-error/80">{error}</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right — Result (desktop) — sticky so it follows scroll */}
          <div className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl">
              <AnimatePresence>
                {loading ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4 p-4">
                    <Card className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        <span className="text-sm text-text-secondary">AI анализирует сочинение...</span>
                      </div>
                      <Skeleton className="mb-3 h-4 w-3/4" />
                      <Skeleton className="mb-3 h-4 w-1/2" />
                      <Skeleton className="h-4 w-2/3" />
                    </Card>
                    <Card className="p-6">
                      <Skeleton className="mb-3 h-4 w-full" />
                      <Skeleton className="mb-3 h-4 w-full" />
                      <Skeleton className="mb-3 h-4 w-3/4" />
                      <Skeleton className="mb-3 h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </Card>
                  </motion.div>
                ) : result ? (
                  <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={openChat} />
                ) : (
                  <Card className="flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-primary shadow-lg shadow-primary/20"
                    >
                      <FileText className="w-10 h-10 text-white" />
                    </motion.div>
                    <h3 className="mb-2 text-xl font-bold text-text-primary">Результат появится здесь</h3>
                    <p className="max-w-xs text-sm text-text-tertiary leading-relaxed">
                      Вставь текст сочинения, выбери предмет и нажми «Проверить» — AI выполнит детальный разбор по критериям.
                    </p>
                  </Card>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile result overlay — full-screen scrollable */}
          <AnimatePresence>
            {showResult && result && (
              <motion.div
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed inset-0 z-50 bg-bg-base lg:hidden flex flex-col"
              >
                {/* Fixed header */}
                <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-border-default bg-bg-base">
                  <h2 className="text-lg font-bold text-text-primary">Результат</h2>
                  <button onClick={() => setShowResult(false)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-bg-elevated text-text-tertiary hover:text-text-primary transition-all active:scale-95">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </div>
                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto">
                  <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={openChat} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
