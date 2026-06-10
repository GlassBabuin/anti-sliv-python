import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ChevronRight, CheckCircle2, Circle, Lock, BookOpen, Pencil,
  Lightbulb, Star, Trophy, Loader2, ArrowLeft, Zap,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Skeleton, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

/* ============================================
   Trainer Page
   ============================================ */

export function TrainerPage() {
  const [steps, setSteps] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentStep, setCurrentStep] = useState(null)
  const [completedSteps, setCompletedSteps] = useState(new Set())
  const [answer, setAnswer] = useState('')
  const [checking, setChecking] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    fetchSteps()
  }, [])

  const fetchSteps = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/trainer/steps`)
      const data = await res.json()
      setSteps(data.steps || [])
    } catch (err) {
      console.error('Failed to fetch trainer steps:', err)
    } finally {
      setLoading(false)
    }
  }

  const openStep = async (stepId) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/trainer/steps/${stepId}`)
      const data = await res.json()
      setCurrentStep(data)
      setAnswer('')
      setFeedback(null)
    } catch (err) {
      console.error('Failed to fetch step:', err)
    }
  }

  const submitAnswer = async () => {
    if (!answer.trim() || !currentStep) return
    setChecking(true)
    setFeedback(null)

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/trainer/steps/${currentStep.id}/check`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer: answer.trim() }),
        }
      )
      const data = await res.json()
      setFeedback(data)

      if (data.passed) {
        setCompletedSteps((prev) => new Set([...prev, currentStep.id]))
      }
    } catch (err) {
      console.error('Failed to check answer:', err)
    } finally {
      setChecking(false)
    }
  }

  const totalSteps = steps.length
  const completedCount = completedSteps.size

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base py-12 px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-10 w-48" />
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Тренажёр сочинений</h1>
          <p className="text-text-secondary mt-2">
            10 шагов от формулировки проблемы до финального сочинения
          </p>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-text-primary">
                {completedCount}/{totalSteps} шагов
              </span>
              <span className="text-xs font-mono text-accent">
                +{steps.slice(0, completedCount).reduce((s, step) => s + (step.xp_reward || 0), 0)} XP
              </span>
            </div>
            <ProgressBar value={completedCount} max={totalSteps} className="h-2" />
          </div>
        </div>

        {/* Step List */}
        <div className="space-y-2 mb-8">
          {steps.map((step, i) => {
            const isCompleted = completedSteps.has(step.id)
            const isLocked = i > 0 && !completedSteps.has(steps[i - 1]?.id) && !isCompleted && currentStep?.id !== step.id
            const isActive = currentStep?.id === step.id

            return (
              <motion.button
                key={step.id}
                onClick={() => !isLocked && openStep(step.id)}
                disabled={isLocked}
                whileHover={!isLocked ? { scale: 1.01 } : {}}
                whileTap={!isLocked ? { scale: 0.99 } : {}}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl transition-all text-left',
                  isActive
                    ? 'bg-accent-subtle border border-accent/20'
                    : isCompleted
                    ? 'bg-bg-elevated border border-border-default'
                    : isLocked
                    ? 'bg-bg-elevated/50 border border-border-default/50 opacity-60 cursor-not-allowed'
                    : 'bg-bg-elevated border border-border-default hover:border-border-strong'
                )}
              >
                <div className="flex-shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-score-perfect" />
                  ) : isLocked ? (
                    <Lock className="w-5 h-5 text-text-tertiary" />
                  ) : (
                    <Circle className={cn('w-5 h-5', isActive ? 'text-accent' : 'text-text-tertiary')} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm font-medium',
                    isCompleted ? 'text-text-primary' : isActive ? 'text-accent' : 'text-text-secondary'
                  )}>
                    {step.title}
                  </p>
                  <p className="text-xs text-text-tertiary mt-0.5 truncate">{step.description}</p>
                </div>
                <Badge variant={isCompleted ? 'success' : isActive ? 'accent' : 'default'}>
                  +{step.xp_reward} XP
                </Badge>
                {!isLocked && <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />}
              </motion.button>
            )
          })}
        </div>

        {/* Active Step Detail */}
        <AnimatePresence>
          {currentStep && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-6 mb-6">
                <button
                  onClick={() => { setCurrentStep(null); setFeedback(null) }}
                  className="flex items-center gap-2 text-sm text-text-tertiary hover:text-text-primary transition-colors mb-6"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Назад к шагам
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-5 h-5 text-accent" />
                  <h2 className="text-xl font-semibold text-text-primary">{currentStep.title}</h2>
                </div>

                {/* Theory */}
                <div className="bg-bg-base rounded-lg p-4 mb-6 border border-border-default">
                  <h3 className="text-sm font-semibold text-text-primary mb-2 uppercase tracking-wider">Теория</h3>
                  <p className="text-sm text-text-secondary whitespace-pre-line leading-relaxed">
                    {currentStep.theory}
                  </p>
                </div>

                {/* Exercise */}
                <div className="bg-bg-base rounded-lg p-4 mb-6 border border-border-default">
                  <h3 className="text-sm font-semibold text-text-primary mb-2 uppercase tracking-wider">Задание</h3>
                  <p className="text-sm text-text-secondary whitespace-pre-line leading-relaxed mb-4">
                    {currentStep.exercise_prompt}
                  </p>

                  <Textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Напиши свой ответ здесь..."
                    className="min-h-[120px]"
                    disabled={checking}
                  />

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 text-xs text-text-tertiary">
                      <Pencil className="w-3 h-3" />
                      {answer.trim().length} символов
                    </div>
                    <Button onClick={submitAnswer} disabled={!answer.trim() || checking} loading={checking}>
                      <Lightbulb className="w-4 h-4" />
                      Проверить ответ
                    </Button>
                  </div>
                </div>

                {/* Feedback */}
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'rounded-lg p-4 border',
                      feedback.passed ? 'bg-success/5 border-success/20' : 'bg-warning/5 border-warning/20'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {feedback.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-score-perfect" />
                      ) : (
                        <Star className="w-5 h-5 text-score-warning" />
                      )}
                      <span className={cn(
                        'text-sm font-semibold',
                        feedback.passed ? 'text-score-perfect' : 'text-score-warning'
                      )}>
                        {feedback.passed ? 'Отлично! Шаг пройден' : 'Хорошая попытка, но есть над чем работать'}
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary mb-3">{feedback.feedback}</p>
                    {feedback.missing_elements?.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-text-tertiary mb-1">Не хватает:</p>
                        <div className="flex flex-wrap gap-1">
                          {feedback.missing_elements.map((el, i) => (
                            <Badge key={i} variant="error">{el}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {feedback.suggestions?.length > 0 && (
                      <div>
                        <p className="text-xs text-text-tertiary mb-1">Рекомендации:</p>
                        <ul className="text-sm text-text-secondary list-disc list-inside space-y-1">
                          {feedback.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                    {feedback.next_step && (
                      <div className="mt-4 pt-4 border-t border-border-default">
                        <Button variant="secondary" onClick={() => openStep(feedback.next_step)} className="w-full">
                          Следующий шаг
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </motion.div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Completion Message */}
        {completedCount === totalSteps && totalSteps > 0 && (
          <Card accent className="p-6 text-center">
            <Trophy className="w-12 h-12 text-accent mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-text-primary mb-2">Тренажёр пройден!</h3>
            <p className="text-text-secondary mb-4">
              Ты прошёл все 10 шагов. Теперь попробуй написать полное сочинение в режиме экзамена.
            </p>
            <Link to="/exam">
              <Button size="lg">
                Перейти к экзамену
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </motion.div>
  )
}