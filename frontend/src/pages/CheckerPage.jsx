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
  {
    id: 'russian',
    name: 'Русский язык',
    essayTypes: [
      { id: 'ege_27', name: 'ЕГЭ, задание 27' },
      { id: 'practice', name: 'Практика по критериям ФИПИ' },
    ],
    topicPlaceholder: 'Например: Ответственность человека за собственные поступки',
  },
  {
    id: 'literature',
    name: 'Литература',
    essayTypes: [
      { id: 'ege_literature', name: 'ЕГЭ по литературе' },
      { id: 'comparative_essay', name: 'Сравнительное сочинение' },
    ],
    topicPlaceholder: 'Например: Конфликт долга и чувства в русской литературе',
  },
  {
    id: 'social_studies',
    name: 'Обществознание',
    essayTypes: [
      { id: 'ege_social', name: 'Мини-сочинение ЕГЭ' },
      { id: 'argumentative', name: 'Аргументированное эссе' },
    ],
    topicPlaceholder: 'Например: Свобода и ответственность в современном обществе',
  },
  {
    id: 'history',
    name: 'История',
    essayTypes: [
      { id: 'ege_history', name: 'Историческое сочинение' },
      { id: 'analysis', name: 'Анализ исторической темы' },
    ],
    topicPlaceholder: 'Например: Роль личности в ходе исторических событий',
  },
  {
    id: 'english',
    name: 'Английский язык',
    essayTypes: [
      { id: 'ege_english', name: 'ЕГЭ, essay / opinion' },
      { id: 'formal_essay', name: 'Formal essay' },
    ],
    topicPlaceholder: 'For example: Can technology improve human communication?',
  },
]

const getSubjectConfig = (subjectId) => SUBJECTS.find((item) => item.id === subjectId) || SUBJECTS[0]

function CriterionCard({ criterion }) {
  const ratio = criterion.max_score > 0 ? criterion.score / criterion.max_score : 0
  const variant = ratio === 1 ? 'success' : ratio >= 0.5 ? 'warning' : 'error'
  const Icon = ratio === 1 ? CheckCircle2 : ratio >= 0.5 ? AlertTriangle : XCircle

  return (
    <div className="rounded-xl border border-border-default bg-bg-base p-4">
      <div className="flex items-start gap-3">
        <Icon
          className={cn(
            'mt-0.5 h-4 w-4 flex-shrink-0',
            variant === 'success' && 'text-score-perfect',
            variant === 'warning' && 'text-score-warning',
            variant === 'error' && 'text-score-bad'
          )}
        />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-text-primary">{criterion.name || criterion.id}</p>
            <Badge variant={variant}>{criterion.score}/{criterion.max_score}</Badge>
          </div>
          <ProgressBar value={criterion.score} max={criterion.max_score} variant={variant} className="h-1.5" />
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-text-secondary">{criterion.comment}</p>
          {criterion.quote ? (
            <div className="rounded-lg border border-border-default bg-bg-elevated px-3 py-2">
              <p className="text-xs uppercase tracking-[0.12em] text-text-tertiary">Фрагмент</p>
              <p className="mt-1 text-sm leading-relaxed text-text-primary whitespace-pre-wrap">{criterion.quote}</p>
            </div>
          ) : null}
          {criterion.suggestion ? (
            <div className="rounded-lg border border-accent/15 bg-accent/5 px-3 py-2">
              <p className="text-xs uppercase tracking-[0.12em] text-accent">Как улучшить</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">{criterion.suggestion}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function ResultPanel({ result, onRecheck, onAskAI }) {
  if (!result) return null

  const totalScore = result.total_score || 0
  const maxScore = result.max_score || 22
  const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-full overflow-y-auto p-6 space-y-6"
    >
      <Card accent className="p-6 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/5" />
        <div className="relative z-10">
          <div className="mb-2 text-5xl font-bold font-mono text-text-primary">
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.1 }}
            >
              {totalScore}
            </motion.span>
            <span className="text-xl text-text-tertiary"> / {maxScore}</span>
          </div>
          <ProgressBar value={totalScore} max={maxScore} className="mb-2 h-2" />
          <p className="text-sm font-mono text-text-tertiary">{percentage.toFixed(1)}%</p>
        </div>
      </Card>

      {Array.isArray(result.warnings) && result.warnings.length > 0 ? (
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-text-primary">
            <AlertTriangle className="h-4 w-4 text-score-warning" />
            Предупреждения
          </h3>
          <div className="space-y-2">
            {result.warnings.map((warning, index) => (
              <p key={index} className="rounded-lg border border-warning/20 bg-warning/10 px-3 py-2 text-sm leading-relaxed text-text-secondary">
                {warning}
              </p>
            ))}
          </div>
        </Card>
      ) : null}

      <Card className="p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-text-primary">
          <Target className="h-4 w-4 text-accent" />
          Критерии оценивания
        </h3>
        <div className="space-y-4">
          {(result.criteria || []).map((criterion) => (
            <CriterionCard key={criterion.id} criterion={criterion} />
          ))}
        </div>
      </Card>

      {result.strengths?.length ? (
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-text-primary">
            <CheckCircle2 className="h-4 w-4 text-score-perfect" />
            Сильные стороны
          </h3>
          <div className="space-y-2">
            {result.strengths.map((item, index) => (
              <div key={index} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-score-perfect" />
                <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {result.weaknesses?.length ? (
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-text-primary">
            <AlertTriangle className="h-4 w-4 text-score-warning" />
            Зоны роста
          </h3>
          <div className="space-y-2">
            {result.weaknesses.map((item, index) => (
              <p key={index} className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">• {item}</p>
            ))}
          </div>
        </Card>
      ) : null}

      {result.recommendations?.length ? (
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-text-primary">
            <Zap className="h-4 w-4 text-accent" />
            Рекомендации
          </h3>
          <div className="space-y-3">
            {result.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent-subtle">
                  <span className="text-xs font-mono text-accent">{index + 1}</span>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">{recommendation}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {result.error_details?.length ? (
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-text-primary">
            <AlertTriangle className="h-4 w-4 text-score-warning" />
            Ошибки ({result.error_details.length})
          </h3>
          <div className="space-y-3">
            {result.error_details.map((errorDetail, index) => (
              <div key={index} className="rounded-lg border border-border-default bg-bg-base p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="error">{errorDetail.type}</Badge>
                  <span className="text-xs font-mono text-text-tertiary break-all">{errorDetail.text}</span>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">{errorDetail.explanation}</p>
                {errorDetail.correction ? (
                  <p className="mt-2 text-sm leading-relaxed text-score-perfect whitespace-pre-wrap">
                    Исправление: {errorDetail.correction}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {result.motivational_message ? (
        <Card glass className="p-4 text-center">
          <p className="text-sm italic leading-relaxed text-text-secondary whitespace-pre-wrap">{result.motivational_message}</p>
        </Card>
      ) : null}

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onRecheck}>
          <RotateCcw className="h-4 w-4" />
          Проверить ещё
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onAskAI}>
          <MessageSquare className="h-4 w-4" />
          Спросить AI
        </Button>
      </div>
    </motion.div>
  )
}

export function CheckerPage() {
  const [text, setText] = useState('')
  const [subject, setSubject] = useState('russian')
  const [essayType, setEssayType] = useState(getSubjectConfig('russian').essayTypes[0].id)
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
  const currentEssayType = subjectConfig.essayTypes.find((item) => item.id === essayType) || subjectConfig.essayTypes[0]

  const handleTextChange = (event) => {
    const value = event.target.value
    setText(value)
    setCharCount(value.length)
    setWordCount(value.trim() ? value.trim().split(/\s+/).length : 0)
  }

  const handleSubjectSelect = (subjectId) => {
    const config = getSubjectConfig(subjectId)
    setSubject(subjectId)
    setEssayType(config.essayTypes[0].id)
    setSubjectOpen(false)
    setEssayTypeOpen(false)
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
        body: JSON.stringify({
          text: text.trim(),
          subject,
          essay_type: essayType,
          topic: topic.trim(),
        }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.detail || 'Ошибка проверки')
      }

      const data = await response.json()
      setResult(data)
    } catch (requestError) {
      setError(requestError.message)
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
      const pastedText = await navigator.clipboard.readText()
      setText(pastedText)
      setCharCount(pastedText.length)
      setWordCount(pastedText.trim() ? pastedText.trim().split(/\s+/).length : 0)
    } catch {
      setError('Не удалось прочитать буфер обмена')
    }
  }

  const isDisabled = loading || text.trim().length < 100

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Проверка сочинения</h1>
          <p className="mt-2 text-text-secondary">
            Укажи предмет, тип работы и тему — AI проверит текст по подходящим критериям.
          </p>
        </div>

        <div className="grid h-[calc(100vh-10rem)] grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Card className="p-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="relative">
                  <p className="mb-1.5 text-xs uppercase tracking-[0.12em] text-text-tertiary">Предмет</p>
                  <button
                    onClick={() => setSubjectOpen((value) => !value)}
                    className="flex w-full items-center justify-between rounded-lg border border-border-default bg-bg-base px-4 py-2.5 text-sm text-text-primary transition-colors hover:border-border-strong"
                  >
                    <span>{subjectConfig.name}</span>
                    <ChevronDown className={cn('h-4 w-4 text-text-tertiary transition-transform', subjectOpen && 'rotate-180')} />
                  </button>
                  {subjectOpen ? (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-border-strong bg-bg-floating shadow-xl">
                      {SUBJECTS.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSubjectSelect(item.id)}
                          className="w-full px-4 py-2.5 text-left text-sm text-text-secondary transition-colors hover:bg-bg-active hover:text-text-primary"
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="relative">
                  <p className="mb-1.5 text-xs uppercase tracking-[0.12em] text-text-tertiary">Тип работы</p>
                  <button
                    onClick={() => setEssayTypeOpen((value) => !value)}
                    className="flex w-full items-center justify-between rounded-lg border border-border-default bg-bg-base px-4 py-2.5 text-sm text-text-primary transition-colors hover:border-border-strong"
                  >
                    <span>{currentEssayType.name}</span>
                    <ChevronDown className={cn('h-4 w-4 text-text-tertiary transition-transform', essayTypeOpen && 'rotate-180')} />
                  </button>
                  {essayTypeOpen ? (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-border-strong bg-bg-floating shadow-xl">
                      {subjectConfig.essayTypes.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setEssayType(item.id)
                            setEssayTypeOpen(false)
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm text-text-secondary transition-colors hover:bg-bg-active hover:text-text-primary"
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs uppercase tracking-[0.12em] text-text-tertiary">Тема сочинения</p>
                <input
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  placeholder={subjectConfig.topicPlaceholder}
                  className="w-full rounded-lg border border-border-default bg-bg-base px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary transition-all duration-150 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/10"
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
                  <button
                    onClick={handlePaste}
                    className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary transition-colors hover:bg-bg-active hover:text-text-primary"
                    aria-label="Вставить"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary transition-colors hover:bg-bg-active hover:text-text-primary"
                    aria-label="Фото"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-lg border border-border-default bg-bg-elevated p-2 text-text-tertiary transition-colors hover:bg-bg-active hover:text-text-primary"
                    aria-label="Файл"
                  >
                    <Upload className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>

            <Button
              size="lg"
              onClick={handleCheck}
              disabled={isDisabled}
              loading={loading}
              className="w-full shadow-lg shadow-accent/20"
            >
              {!loading ? <Search className="h-4 w-4" /> : null}
              {loading ? 'Проверяем...' : 'Проверить сочинение'}
            </Button>

            {error ? (
              <div className="rounded-lg border border-error/20 bg-error/10 p-4 text-sm text-error">
                {error}
              </div>
            ) : null}
          </div>

          <div className="hidden lg:block">
            <AnimatePresence>
              {loading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col gap-4 p-4">
                  <Card className="p-6">
                    <div className="mb-4 flex items-center gap-3">
                      <Loader2 className="h-5 w-5 animate-spin text-accent" />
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
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-subtle"
                  >
                    <FileText className="h-8 w-8 text-accent" />
                  </motion.div>
                  <h3 className="mb-2 text-xl font-semibold text-text-primary">Результат появится здесь</h3>
                  <p className="max-w-xs text-sm text-text-tertiary">
                    Вставь текст сочинения, выбери предмет и тип работы — AI выполнит подробную проверку по критериям.
                  </p>
                </Card>
              )}
            </AnimatePresence>
          </div>

          {showResult && result ? (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-bg-base lg:hidden">
              <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-text-primary">Результат</h2>
                  <button onClick={() => setShowResult(false)} className="rounded-lg p-2 hover:bg-bg-active">
                    <ArrowLeft className="h-5 w-5 text-text-tertiary" />
                  </button>
                </div>
                <ResultPanel result={result} onRecheck={handleRecheck} onAskAI={() => {}} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
