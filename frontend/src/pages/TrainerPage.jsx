import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ChevronRight, CheckCircle2, Circle, Lock, BookOpen, Pencil,
  Lightbulb, Star, Trophy, Loader2, ArrowLeft, Zap, Sparkles,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

/* Local fallback steps */
const LOCAL_STEPS = [
  {
    id: 'step_1', title: 'Формулировка проблемы', xp_reward: 30,
    description: 'Научись точно формулировать проблему исходного текста.',
    theory: 'Проблема — это вопрос, над которым размышляет автор текста. В сочинении ЕГЭ проблема должна быть сформулирована чётко, в 1-2 предложениях, в самом начале работы.\n\nХороший пример:\n«В предложенном для анализа тексте автор поднимает проблему влияния технологий на человеческие отношения.»\n\nЧастые ошибки:\n• Подмена проблемы темой («В тексте говорится о технологиях»)\n• Слишком общая формулировка («Проблемы современного мира»)\n• Отсутствие автора («В нашем мире технологии...»)',
    exercise_prompt: 'Прочитай текст и сформулируй проблему одним предложением:\n\n«Мы живём в эпоху, когда информация доступна одним кликом. Но парадокс: чем больше мы знаем, тем меньше понимаем...»',
    expected_elements: ['проблема', 'текст', 'автор'],
  },
  {
    id: 'step_2', title: 'Комментарий к проблеме', xp_reward: 40,
    description: 'Научись комментировать проблему с двумя примерами-иллюстрациями.',
    theory: 'Комментарий — это разъяснение проблемы автором текста. Нужно привести 2 примера-иллюстрации из текста и пояснить их.\n\nСтруктура комментария:\n1. Первый пример-иллюстрация + пояснение\n2. Второй пример-иллюстрация + пояснение\n3. Смысловая связь между примерами\n\nВажно: примеры должны быть ИЗ ТЕКСТА, не из головы!',
    exercise_prompt: 'Найди в тексте 2 примера-иллюстрации к проблеме и поясни их. Напиши 3-4 предложения.',
    expected_elements: ['пример', 'пояснение', 'связь'],
  },
  {
    id: 'step_3', title: 'Позиция автора', xp_reward: 40,
    description: 'Научись определять и формулировать позицию автора.',
    theory: 'Позиция автора — это отношение автора к сформулированной проблеме. Она может быть выражена прямо или косвенно.\n\nКак найти позицию автора:\n1. Задай вопрос: «Что автор хочет сказать этой проблемой?»\n2. Ищи оценочные суждения, эмоциональные фразы\n3. Обрати внимание на финал текста — часто позиция там',
    exercise_prompt: 'Определи позицию автора текста и вырази своё отношение к ней.',
    expected_elements: ['позиция', 'автор', 'соглас'],
  },
  {
    id: 'step_4', title: 'Собственная позиция и аргументация', xp_reward: 50,
    description: 'Научись обосновывать свою позицию аргументами из литературы.',
    theory: 'Собственная позиция должна быть:\n1. Чётко сформулирована\n2. Обоснована минимум 1 аргументом\n3. Аргумент — из литературы, истории, науки или жизни',
    exercise_prompt: 'Сформулируй свою позицию и приведи аргумент из литературного произведения.',
    expected_elements: ['позиция', 'аргумент', 'произведение'],
  },
  {
    id: 'step_5', title: 'Смысловая цельность и композиция', xp_reward: 60,
    description: 'Научись писать логически связное сочинение.',
    theory: 'Структура сочинения ЕГЭ:\n1. Вступление — формулировка проблемы\n2. Комментарий — 2 примера из текста\n3. Позиция автора\n4. Собственная позиция + аргумент\n5. Заключение — вывод',
    exercise_prompt: 'Напиши сочинение по заданной теме, соблюдая структуру из 5 абзацев.',
    expected_elements: ['вступление', 'комментарий', 'позиция', 'заключение'],
  },
  {
    id: 'step_6', title: 'Речевые нормы', xp_reward: 30,
    description: 'Повтори основные речевые ошибки и как их избежать.',
    theory: 'Типичные речевые ошибки:\n1. Плеоназм — лишние слова («свободная вакансия»)\n2. Тавтология — повтор однокоренных слов\n3. Неверное употребление слов\n4. Нарушение лексической сочетаемости',
    exercise_prompt: 'Найди и исправь речевые ошибки в предложениях ниже.',
    expected_elements: ['ошибка', 'исправл'],
  },
  {
    id: 'step_7', title: 'Орфография', xp_reward: 30,
    description: 'Повтори основные орфографические правила для ЕГЭ.',
    theory: 'Частые орфографические ошибки:\n1. НЕ с разными частями речи\n2. Н и НН в суффиксах\n3. Чередующиеся гласные в корне\n4. Правописание приставок ПРЕ- и ПРИ-',
    exercise_prompt: 'Выбери правильный вариант написания слов в предложениях.',
    expected_elements: ['правописание', 'правил'],
  },
  {
    id: 'step_8', title: 'Пунктуация', xp_reward: 30,
    description: 'Повтори правила расстановки знаков препинания.',
    theory: 'Частые пунктуационные ошибки:\n1. Запятые в сложноподчинённых предложениях\n2. Запятые при причастных и деепричастных оборотах\n3. Тире между подлежащим и сказуемым\n4. Запятые при однородных членах',
    exercise_prompt: 'Расставь знаки препинания в предложениях.',
    expected_elements: ['запят', 'знак'],
  },
  {
    id: 'step_9', title: 'Грамматика', xp_reward: 30,
    description: 'Повтори основные грамматические нормы.',
    theory: 'Частые грамматические ошибки:\n1. Неправильное построение с деепричастным оборотом\n2. Нарушение связи подлежащего и сказуемого\n3. Неправильное употребление падежной формы\n4. Ошибки при однородных членах',
    exercise_prompt: 'Найди и исправь грамматические ошибки в предложениях.',
    expected_elements: ['грамматик', 'ошибк'],
  },
  {
    id: 'step_10', title: 'Финальное сочинение', xp_reward: 100,
    description: 'Напиши полное сочинение по реалистичной теме ЕГЭ.',
    theory: 'Теперь ты готов написать полное сочинение! Помни:\n- Следуй структуре из 5 абзацев\n- Используй все навыки\n- Перечитай перед отправкой\n- Не забудь про аргумент из литературы\n\nУдачи! Ты справишься!',
    exercise_prompt: 'Напиши сочинение по тексту (200-300 слов). Тема будет предоставлена.',
    expected_elements: ['проблема', 'комментарий', 'позиция', 'аргумент'],
  },
]

const STEP_ICONS = ['🎯', '💬', '🧭', '💡', '🏗️', '✍️', '🔤', '❗', '📝', '🏆']

export function TrainerPage() {
  const [steps, setSteps] = useState(LOCAL_STEPS)
  const [currentStep, setCurrentStep] = useState(null)
  const [completedSteps, setCompletedSteps] = useState(new Set())
  const [answer, setAnswer] = useState('')
  const [checking, setChecking] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    // Try to load from API, fallback to local
    fetch(`${API_BASE}/api/v1/trainer/steps`)
      .then(r => r.json())
      .then(data => { if (data.steps?.length) setSteps(data.steps) })
      .catch(() => {})
  }, [])

  const openStep = async (stepId) => {
    // Try API first, fallback to local
    let stepData = LOCAL_STEPS.find(s => s.id === stepId)
    try {
      const res = await fetch(`${API_BASE}/api/v1/trainer/steps/${stepId}`)
      const data = await res.json()
      if (data?.id) stepData = data
    } catch {}

    setCurrentStep(stepData)
    setAnswer('')
    setFeedback(null)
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
      if (res.ok) {
        const data = await res.json()
        setFeedback(data)
        if (data.passed) setCompletedSteps(prev => new Set([...prev, currentStep.id]))
        setChecking(false)
        return
      }
    } catch {}

    // Fallback: simple local check
    await new Promise(r => setTimeout(r, 1500)) // simulate thinking
    const wordCount = answer.trim().split(/\s+/).length
    const passed = wordCount >= 15
    const expected = currentStep.expected_elements || []
    const found = expected.filter(el => answer.toLowerCase().includes(el.toLowerCase()))

    setFeedback({
      passed,
      score_percent: Math.min(100, Math.round((found.length / Math.max(expected.length, 1)) * 70 + (wordCount >= 15 ? 30 : 0))),
      feedback: passed
        ? 'Отличная работа! Ты хорошо справился с этим заданием. Продолжай в том же духе! 💪'
        : `Неплохая попытка! Попробуй включить ключевые слова: ${expected.join(', ')}. Напиши подробнее (минимум 15 слов).`,
      missing_elements: expected.filter(el => !answer.toLowerCase().includes(el.toLowerCase())),
      suggestions: found.length < expected.length
        ? ['Добавь недостающие ключевые элементы', 'Напиши подробнее — минимум 2-3 предложения']
        : ['Всё отлично! Переходи к следующему шагу'],
      next_step: passed ? LOCAL_STEPS.find(s => {
        const idx = LOCAL_STEPS.findIndex(l => l.id === currentStep.id)
        return LOCAL_STEPS.indexOf(s) === idx + 1
      })?.id : null,
    })
    if (passed) setCompletedSteps(prev => new Set([...prev, currentStep.id]))
    setChecking(false)
  }

  const totalSteps = steps.length || LOCAL_STEPS.length
  const completedCount = completedSteps.size

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary">
              <Zap className="w-5 h-5 text-white" />
            </div>
            Тренажёр сочинений
          </h1>
          <p className="text-text-secondary mt-2">
            10 шагов от формулировки проблемы до финального сочинения
          </p>

          {/* Progress */}
          <div className="mt-6 p-4 rounded-2xl bg-bg-elevated border border-border-default">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-text-primary">
                {completedCount}/{totalSteps} шагов
              </span>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-warm" />
                <span className="text-xs font-mono font-bold text-primary">
                  +{LOCAL_STEPS.slice(0, completedCount).reduce((s, step) => s + (step.xp_reward || 0), 0)} XP
                </span>
              </div>
            </div>
            <ProgressBar value={completedCount} max={totalSteps} className="h-3" />
          </div>
        </motion.div>

        {/* Step List */}
        <div className="space-y-3 mb-8">
          {(steps.length ? steps : LOCAL_STEPS).map((step, i) => {
            const localStep = LOCAL_STEPS[i] || step
            const isCompleted = completedSteps.has(step.id)
            const isLocked = i > 0 && !completedSteps.has(LOCAL_STEPS[i - 1]?.id) && !isCompleted && currentStep?.id !== step.id
            const isActive = currentStep?.id === step.id

            return (
              <motion.button
                key={step.id}
                onClick={() => !isLocked && openStep(step.id)}
                disabled={isLocked}
                whileHover={!isLocked ? { scale: 1.01, x: 4 } : {}}
                whileTap={!isLocked ? { scale: 0.99 } : {}}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 text-left',
                  'border',
                  isActive
                    ? 'bg-gradient-to-r from-primary/10 to-warm/5 border-primary/30 shadow-md shadow-primary/10'
                    : isCompleted
                    ? 'bg-success/[0.03] border-success/20 hover:border-success/40 hover:shadow-sm'
                    : isLocked
                    ? 'bg-bg-elevated/30 border-border-default/50 opacity-50 cursor-not-allowed'
                    : 'bg-bg-elevated border-border-default hover:border-primary/20 hover:shadow-sm',
                )}
              >
                {/* Step number/icon */}
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all text-lg',
                  isActive ? 'bg-gradient-primary shadow-primary shadow-md' :
                  isCompleted ? 'bg-success/20' :
                  isLocked ? 'bg-bg-active' : 'bg-primary/10',
                )}>
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-score-perfect" />
                  ) : isLocked ? (
                    <Lock className="w-5 h-5 text-text-tertiary" />
                  ) : (
                    <span>{STEP_ICONS[i] || `${i + 1}`}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm font-semibold',
                    isCompleted ? 'text-text-primary' : isActive ? 'text-primary' : isLocked ? 'text-text-tertiary' : 'text-text-primary',
                  )}>
                    {step.title}
                  </p>
                  <p className="text-xs text-text-tertiary mt-0.5 truncate">{step.description}</p>
                </div>

                <Badge variant={isCompleted ? 'success' : isActive ? 'warm' : 'default'}>
                  +{step.xp_reward} XP
                </Badge>

                {!isLocked && (
                  <ChevronRight className={cn(
                    'w-4 h-4 flex-shrink-0 transition-transform',
                    isActive ? 'text-primary rotate-90' : 'text-text-tertiary',
                  )} />
                )}
              </motion.button>
            )
          })}
        </div>

        {/* Active Step Detail */}
        <AnimatePresence mode="wait">
          {currentStep && (
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, type: 'spring', stiffness: 300, damping: 30 }}
            >
              <Card className="p-6 mb-6">
                <button
                  onClick={() => { setCurrentStep(null); setFeedback(null) }}
                  className="flex items-center gap-2 text-sm text-text-tertiary hover:text-primary transition-colors mb-6 group"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  Назад к шагам
                </button>

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-primary">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-text-primary">{currentStep.title}</h2>
                </div>

                {/* Theory */}
                <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/10 p-5 mb-6">
                  <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Теория
                  </h3>
                  <p className="text-sm text-text-secondary whitespace-pre-line leading-relaxed">
                    {currentStep.theory}
                  </p>
                </div>

                {/* Exercise */}
                <div className="rounded-2xl border border-border-default bg-bg-base p-5 mb-6">
                  <h3 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Pencil className="w-4 h-4 text-warm" />
                    Задание
                  </h3>
                  <p className="text-sm text-text-secondary whitespace-pre-line leading-relaxed mb-4">
                    {currentStep.exercise_prompt}
                  </p>

                  <Textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Напиши свой ответ здесь..."
                    className="min-h-[140px]"
                    disabled={checking}
                  />

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2 text-xs text-text-tertiary">
                      <Pencil className="w-3 h-3" />
                      {answer.trim().length} символов • {answer.trim() ? answer.trim().split(/\s+/).length : 0} слов
                    </div>
                    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                      <Button onClick={submitAnswer} disabled={!answer.trim() || checking} loading={checking}>
                        <Sparkles className="w-4 h-4" />
                        Проверить ответ
                      </Button>
                    </motion.div>
                  </div>
                </div>

                {/* Feedback */}
                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className={cn(
                        'rounded-2xl p-5 border',
                        feedback.passed
                          ? 'bg-success/[0.05] border-success/20'
                          : 'bg-warning/[0.05] border-warning/20',
                      )}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <motion.div
                          animate={feedback.passed ? { rotate: [0, 15, -10, 15, 0], scale: [1, 1.2, 1] } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          {feedback.passed ? (
                            <div className="w-10 h-10 rounded-xl bg-success/20 flex items-center justify-center">
                              <Trophy className="w-5 h-5 text-score-perfect" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center">
                              <Star className="w-5 h-5 text-score-warning" />
                            </div>
                          )}
                        </motion.div>
                        <div>
                          <span className={cn(
                            'text-sm font-bold',
                            feedback.passed ? 'text-score-perfect' : 'text-score-warning',
                          )}>
                            {feedback.passed ? '🎉 Отлично! Шаг пройден!' : '🔄 Хорошая попытка!'}
                          </span>
                          {feedback.score_percent !== undefined && (
                            <p className="text-[10px] font-mono text-text-tertiary mt-0.5">
                              Оценка: {feedback.score_percent}%
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-text-secondary mb-4 leading-relaxed">{feedback.feedback}</p>

                      {feedback.missing_elements?.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-text-tertiary mb-2 font-semibold uppercase tracking-wider">Не хватает:</p>
                          <div className="flex flex-wrap gap-2">
                            {feedback.missing_elements.map((el, i) => (
                              <Badge key={i} variant="error">{el}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {feedback.suggestions?.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-text-tertiary mb-2 font-semibold uppercase tracking-wider">💡 Рекомендации:</p>
                          <ul className="space-y-1.5">
                            {feedback.suggestions.map((s, i) => (
                              <li key={i} className="text-sm text-text-secondary flex items-start gap-2">
                                <ChevronRight className="w-3 h-3 text-primary mt-1 flex-shrink-0" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {feedback.next_step && (
                        <div className="mt-4 pt-4 border-t border-border-default">
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button variant="primary" onClick={() => openStep(feedback.next_step)} className="w-full">
                              Следующий шаг
                              <ChevronRight className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Completion */}
        {completedCount === totalSteps && totalSteps > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Card gradient className="p-8 text-center">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="inline-block mb-4"
              >
                <Trophy className="w-16 h-16 text-warm" />
              </motion.div>
              <h3 className="text-2xl font-bold text-text-primary mb-2">Тренажёр пройден! 🎉</h3>
              <p className="text-text-secondary mb-6">
                Ты прошёл все 10 шагов. Теперь попробуй написать полное сочинение в режиме экзамена.
              </p>
              <Link to="/exam">
                <Button size="lg" className="shadow-primary">
                  Перейти к экзамену
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </Card>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
