import React, { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileText,
  Loader2,
  MessageSquare,
  RotateCcw,
  Search,
  Target,
  Upload,
  XCircle,
  Zap,
} from 'lucide-react'

import { Badge, Button, Card, ProgressBar, Skeleton, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'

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
  const ratio = criterion.max_score > 0 ? criterion.score / criterion.max_score : 0
  const variant = ratio === 1 ? 'success' : ratio >= 0.5 ? 'warning' : 'error'
  const Icon = ratio === 1 ? CheckCircle2 : ratio >= 0.5 ? AlertTriangle : XCircle

  return (
    <div className="rounded-xl border border-border-default bg-bg-base p-4 hover:border-border-strong transition-colors">
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 w-4 h-4 flex-shrink-0',
          variant === 'success' && 'text-score-perfect',
          variant === 'warning' && 'text-score-warning',
          variant === 'error' && 'text-score-bad',
        )} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-text-primary">{criterion.name || criterion.id}</p>
            <Badge variant={variant}>{criterion.score}/{criterion.max_score}</Badge>
          </div>
          <ProgressBar value={criterion.score} max={criterion.max_score} variant={variant} className="h-1.5" />
          {criterion.comment && <p className="text-sm text-text-secondary leading-relaxed">{criterion.comment}</p>}
          {criterion.quote && (
            <div className="rounded-lg border border-border-default bg-bg-elevated px-3 py-2">
              <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Фрагмент</p>
              <p className="text-sm text-text-primary leading-relaxed">{criterion.quote}</p>
            </div>
          )}
          {criterion.suggestion && (
            <div className="rounded-lg border border-primary/15 bg-primary/5 px-3 py-2">
              <p className="text-[10px] uppercase tracking-widest text-primary mb-1">Как улучшить</p>
              <p className="text-sm text-text-secondary leading-relaxed">{criterion.suggestion}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ResultPanel({ result, onRecheck, onAskAI }) {
  if (!result) return null
  const total = result.total_score || 0
  const max = result.max_score || 22
  const pct = max > 0 ? (total / max * 100) : 0

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="h-full overflow-y-auto p-6 space-y-5"
    >
      {/* Score header */}
      <Card gradient className="p-6 text-center relative overflow-hidden">
        <div className="relative z-10">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
          >
            <span className="text-5xl font-extrabold font-mono text-text-primary">{total}</span>
            <span className="text-xl text-text-tertiary"> / {max}</span>
          </motion.div>
          <ProgressBar value={total} max={max} className="h-2.5 mt-4" />
          <p className="text-sm font-mono text-text-tertiary mt-2">{pct.toFixed(1)}%</p>
        </div>
      </Card>

      {/* Warnings */}
      {result.warnings?.length > 0 && (
        <Card className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
            <AlertTriangle className="w-4 h-4 text-score-warning" />
            Предупреждения
          </h3>
          <div className="space-y-2">
            {result.warnings.map((w, i) => (
              <p key={i} className="rounded-lg border border-warning/20 bg-warning/5 px-3 py-2 text-sm text-text-secondary">{w}</p>
            ))}
          </div>
        </Card>
      )}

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
              <div key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-score-perfect flex-shrink-0 mt-0.5" />
                <p className="text-sm text-text-secondary">{s}</p>
              </div>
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
              <p key={i} className="text-sm text-text-secondary">{w}</p>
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
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary-subtle flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold font-mono text-primary">{i + 1}</span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{r}</p>
              </div>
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
              <div key={i} className="rounded-lg border border-border-default bg-bg-base p-3">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="error">{e.type}</Badge>
                  <span className="text-xs font-mono text-text-tertiary">{e.text}</span>
                </div>
                <p className="text-sm text-text-secondary">{e.explanation}</p>
                {e.correction && <p className="mt-2 text-sm text-score-perfect">Исправление: {e.correction}</p>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Motivational */}
      {result.motivational_message && (
        <Card gradient className="p-4 text-center">
          <p className="text-sm italic text-text-secondary">{result.motivational_message}</p>
        </Card>
      )}

      {/* Actions */}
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
  const textareaRef = useRef(null)

  const subjectConfig = useMemo(() => getSubjectConfig(subject), [subject])
  const currentEssayType = subjectConfig.essayTypes.find(t => t.id === essayType) || subjectConfig.essayTypes[0]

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
      setResult(await res.json())
    } catch (e) {
      setError(e.message)
      setShowResult(false)
    } finally {
      setLoading(false)
    }
  }

  const handleRecheck = () => { setResult(null); setShowResult(false); textareaRef.current?.focus() }

  const handlePaste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      setText(t); setCharCount(t.length); setWordCount(t.trim() ? t.trim().split(/\s+/).length : 0)
    } catch { setError('Не удалось прочитать буфер обмена') }
  }

  const isDisabled = loading || text.trim().length < 100

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Проверка сочинения</h1>
          <p className="mt-2 text-text-secondary">Укажи предмет и тип работы — AI проверит по подходящим критериям.</p>
        </div>

        <div className="grid h-[calc(100vh-12rem)] grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left — Input */}
          <div className="flex flex-col gap-4">
            <Card className="p-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Subject dropdown */}
                <div className="relative">
                  <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Предмет</p>
                  <button
                    onClick={() => setSubjectOpen(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-border-default bg-bg-base px-4 py-2.5 text-sm text-text-primary transition-colors hover:border-border-strong"
                  >
                    {subjectConfig.name}
                    <ChevronDown className={cn('w-4 h-4 text-text-tertiary transition-transform', subjectOpen && 'rotate-180')} />
                  </button>
                  {subjectOpen && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border-strong bg-bg-floating shadow-xl">
                      {SUBJECTS.map(s => (
                        <button key={s.id} onClick={() => handleSubjectSelect(s.id)}
                          className="w-full px-4 py-2.5 text-left text-sm text-text-secondary transition-colors hover:bg-bg-active hover:text-text-primary">
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {/* Type dropdown */}
                <div className="relative">
                  <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Тип работы</p>
                  <button
                    onClick={() => setEssayTypeOpen(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-border-default bg-bg-base px-4 py-2.5 text-sm text-text-primary transition-colors hover:border-border-strong"
                  >
                    {currentEssayType.name}
                    <ChevronDown className={cn('w-4 h-4 text-text-tertiary transition-transform', essayTypeOpen && 'rotate-180')} />
                  </button>
                  {essayTypeOpen && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border-strong bg-bg-floating shadow-xl">
                      {subjectConfig.essayTypes.map(t => (
                        <button key={t.id} onClick={() => { setEssayType(t.id); setEssayTypeOpen(false) }}
                          className="w-full px-4 py-2.5 text-left text-sm text-text-secondary transition-colors hover:bg-bg-active hover:text-text-primary">
                          {t.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {/* Topic */}
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-widest font-semibold text-text-tertiary">Тема сочинения</p>
                <input
                  value={topic} onChange={e => setTopic(e.target.value)}
                  placeholder={subjectConfig.topicPlaceholder}
                  className="w-full rounded-xl border border-border-default bg-bg-base px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10"
                />
              </div>
            </Card>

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
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handlePaste} className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary hover:bg-bg-active hover:text-text-primary transition-colors" aria-label="Вставить">
                    <Copy className="w-4 h-4" />
                  </button>
                  <button className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary hover:bg-bg-active hover:text-text-primary transition-colors" aria-label="Фото">
                    <Camera className="w-4 h-4" />
                  </button>
                  <button className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary hover:bg-bg-active hover:text-text-primary transition-colors" aria-label="Файл">
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>

            <Button size="lg" onClick={handleCheck} disabled={isDisabled} loading={loading} className="w-full shadow-primary">
              {!loading && <Search className="w-4 h-4" />}
              {loading ? 'Проверяем...' : 'Проверить сочинение'}
            </Button>

            {error && (
              <div className="rounded-xl border border-error/20 bg-error/5 p-4 text-sm text-error">{error}</div>
            )}
          </div>

          {/* Right — Result (desktop) */}
          <div className="hidden lg:block">
            <AnimatePresence>
              {loading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col gap-4 p-4">
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      <span className="text-sm text-text-secondary">AI анализирует сочинение...</span>
                    </div>
                    <Skeleton className="mb-3 h-4 w-3/4" />
                    <Skeleton className="mb-3 h-4 w-1/2" />
                    <Skeleton className="h-4 w-2/3" />
                  </Card>
                  <Card className="flex-1 p-6">
                    <Skeleton className="mb-3 h-4 w-full" />
                    <Skeleton className="mb-3 h-4 w-full" />
                    <Skeleton className="mb-3 h-4 w-3/4" />
                    <Skeleton className="mb-3 h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </Card>
                </motion.div>
              ) : result ? (
                <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={() => {}} />
              ) : (
                <Card className="flex h-full flex-col items-center justify-center p-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-subtle">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-text-primary">Результат появится здесь</h3>
                  <p className="max-w-xs text-sm text-text-tertiary">
                    Вставь текст сочинения, выбери предмет — AI выполнит проверку по критериям.
                  </p>
                </Card>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile result overlay */}
          {showResult && result && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-bg-base lg:hidden">
              <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-text-primary">Результат</h2>
                  <button onClick={() => setShowResult(false)} className="rounded-lg p-2 hover:bg-bg-active">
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
