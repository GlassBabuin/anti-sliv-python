import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronRight, CheckCircle2, Lock, BookOpen, Pencil,
  Lightbulb, Star, Trophy, ArrowLeft, Zap, Sparkles,
  Clock, Target, RefreshCw, Flame, Dices, Filter,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, Textarea } from '../components/ui'
import { cn } from '../lib/utils.js'
import { useProgressStore } from '../stores/progressStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

/* ===== TOPIC BANK — categorized by subject and difficulty ===== */
const TOPIC_BANK = {
  russian: {
    label: 'Русский язык',
    emoji: '🇷🇺',
    color: 'from-blue-500 to-indigo-600',
    topics: {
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
  },
  literature: {
    label: 'Литература',
    emoji: '📚',
    color: 'from-emerald-500 to-teal-600',
    topics: {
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
  },
  social: {
    label: 'Обществознание',
    emoji: '⚖️',
    color: 'from-amber-500 to-orange-600',
    topics: {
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
  },
  history: {
    label: 'История',
    emoji: '🏛️',
    color: 'from-rose-500 to-red-600',
    topics: {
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
  },
}

const DIFFICULTY_CONFIG = {
  easy: { label: 'Базовый', color: 'text-score-perfect', bg: 'bg-success-subtle border-success/20', stars: 1 },
  medium: { label: 'Средний', color: 'text-score-warning', bg: 'bg-warning-subtle border-warning/20', stars: 2 },
  hard: { label: 'Сложный', color: 'text-error', bg: 'bg-error-subtle border-error/20', stars: 3 },
}

/* ===== TRAINING STEPS ===== */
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

/* ===== Topic Card ===== */
function TopicCard({ topic, subject, difficulty, onStart }) {
  const config = DIFFICULTY_CONFIG[difficulty]
  const subjectData = TOPIC_BANK[subject]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group"
    >
      <Card className="p-4 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer" onClick={() => onStart(topic, subject)}>
        <div className="flex items-start gap-3">
          <div className={cn(
            'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-lg flex-shrink-0 shadow-md',
            subjectData?.color || 'from-primary to-accent',
          )}>
            {subjectData?.emoji || '📝'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-text-primary font-medium leading-snug line-clamp-2">{topic}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={difficulty === 'easy' ? 'success' : difficulty === 'medium' ? 'warning' : 'error'}>
                {config.label}
              </Badge>
              <span className="text-[10px] text-text-tertiary">{subjectData?.label}</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
        </div>
      </Card>
    </motion.div>
  )
}

/* ===== MAIN PAGE ===== */
export function TrainerPage() {
  const progress = useProgressStore()
  const [view, setView] = useState('bank') // 'bank' | 'steps' | 'exercise'
  const [selectedSubject, setSelectedSubject] = useState('russian')
  const [selectedDifficulty, setSelectedDifficulty] = useState('all')
  const [currentStep, setCurrentStep] = useState(null)
  const [completedSteps, setCompletedSteps] = useState(() => {
    try {
      const saved = localStorage.getItem('anti-sliv-trainer-completed')
      return saved ? new Set(JSON.parse(saved)) : new Set()
    } catch { return new Set() }
  })
  const [answer, setAnswer] = useState('')
  const [checking, setChecking] = useState(false)
  const [feedback, setFeedback] = useState(null)

  // Persist completed steps
  useEffect(() => {
    localStorage.setItem('anti-sliv-trainer-completed', JSON.stringify([...completedSteps]))
  }, [completedSteps])

  // Filter topics
  const filteredTopics = useMemo(() => {
    const subject = TOPIC_BANK[selectedSubject]
    if (!subject) return []
    if (selectedDifficulty === 'all') {
      return Object.entries(subject.topics).flatMap(([diff, topics]) =>
        topics.map(t => ({ topic: t, subject: selectedSubject, difficulty: diff }))
      )
    }
    return (subject.topics[selectedDifficulty] || []).map(t => ({
      topic: t, subject: selectedSubject, difficulty: selectedDifficulty,
    }))
  }, [selectedSubject, selectedDifficulty])

  const openStep = async (stepId) => {
    let stepData = LOCAL_STEPS.find(s => s.id === stepId)
    try {
      const res = await fetch(`${API_BASE}/api/v1/trainer/steps/${stepId}`)
      if (res.ok) {
        const data = await res.json()
        if (data?.id) stepData = data
      }
    } catch {}

    setCurrentStep(stepData)
    setAnswer('')
    setFeedback(null)
    setView('exercise')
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
        if (data.passed) {
          setCompletedSteps(prev => new Set([...prev, currentStep.id]))
          progress.addXP(currentStep.xp_reward || 30)
        }
        setChecking(false)
        return
      }
    } catch {}

    // Fallback: simple local check
    await new Promise(r => setTimeout(r, 1500))
    const wordCount = answer.trim().split(/\s+/).length
    const passed = wordCount >= 15
    const expected = currentStep.expected_elements || []
    const found = expected.filter(el => answer.toLowerCase().includes(el.toLowerCase()))

    const result = {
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
    }

    setFeedback(result)
    if (passed) {
      setCompletedSteps(prev => new Set([...prev, currentStep.id]))
      progress.addXP(currentStep.xp_reward || 30)
    }
    setChecking(false)
  }

  const navigate = useNavigate()

  const handleTopicStart = (topic, subject) => {
    // Map trainer subject keys to checker subject keys
    const subjectMap = { social: 'social_studies' }
    const checkerSubject = subjectMap[subject] || subject
    navigate(`/checker?topic=${encodeURIComponent(topic)}&subject=${encodeURIComponent(checkerSubject)}`)
  }

  const totalSteps = LOCAL_STEPS.length
  const completedCount = completedSteps.size

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            Банк заданий
          </h1>
          <p className="text-text-secondary mt-2">
            Темы сочинений и пошаговые упражнения для подготовки к ЕГЭ
          </p>
        </motion.div>

        {/* View Tabs */}
        <div className="flex gap-2 mb-8">
          {[
            { id: 'bank', label: 'Темы сочинений', icon: Target },
            { id: 'steps', label: 'Пошаговый тренажёр', icon: Zap },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id)}
              className={cn(
                'flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all',
                view === tab.id
                  ? 'bg-gradient-primary text-white shadow-primary'
                  : 'bg-bg-elevated border border-border-default text-text-secondary hover:text-text-primary hover:border-primary/30',
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== TOPIC BANK VIEW ===== */}
        <AnimatePresence mode="wait">
          {view === 'bank' && (
            <motion.div
              key="bank"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Subject filters */}
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(TOPIC_BANK).map(([key, subj]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedSubject(key)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border',
                      selectedSubject === key
                        ? 'bg-gradient-primary text-white border-primary shadow-primary'
                        : 'bg-bg-elevated text-text-secondary border-border-default hover:border-primary/30',
                    )}
                  >
                    <span className="text-base">{subj.emoji}</span>
                    {subj.label}
                  </button>
                ))}
              </div>

              {/* Difficulty filter */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setSelectedDifficulty('all')}
                  className={cn(
                    'px-3.5 py-2 rounded-lg text-xs font-medium transition-all border',
                    selectedDifficulty === 'all'
                      ? 'bg-bg-active text-text-primary border-border-default'
                      : 'text-text-tertiary border-transparent hover:text-text-secondary',
                  )}
                >
                  Все уровни
                </button>
                {Object.entries(DIFFICULTY_CONFIG).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedDifficulty(key)}
                    className={cn(
                      'px-3.5 py-2 rounded-lg text-xs font-medium transition-all border',
                      selectedDifficulty === key
                        ? `${cfg.bg} ${cfg.color} border-current`
                        : 'text-text-tertiary border-transparent hover:text-text-secondary',
                    )}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <Card className="p-4 text-center">
                  <p className="text-2xl font-black text-primary font-mono">{filteredTopics.length}</p>
                  <p className="text-[10px] uppercase tracking-widest text-text-tertiary mt-1">Тем</p>
                </Card>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-black text-warm font-mono">{Object.keys(TOPIC_BANK).length}</p>
                  <p className="text-[10px] uppercase tracking-widest text-text-tertiary mt-1">Предметов</p>
                </Card>
                <Card className="p-4 text-center">
                  <p className="text-2xl font-black text-score-perfect font-mono">3</p>
                  <p className="text-[10px] uppercase tracking-widest text-text-tertiary mt-1">Уровня</p>
                </Card>
              </div>

              {/* Topic list */}
              <div className="space-y-2">
                {filteredTopics.map((item, i) => (
                  <TopicCard
                    key={`${item.subject}-${item.difficulty}-${i}`}
                    topic={item.topic}
                    subject={item.subject}
                    difficulty={item.difficulty}
                    onStart={handleTopicStart}
                  />
                ))}
              </div>

              {filteredTopics.length === 0 && (
                <Card className="p-8 text-center">
                  <Target className="w-12 h-12 text-text-tertiary mx-auto mb-3 opacity-30" />
                  <p className="text-text-secondary">Нет тем для выбранных фильтров</p>
                </Card>
              )}

              {/* Quick link to checker */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8"
              >
                <Card gradient className="p-6 text-center">
                  <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-text-primary mb-2">Готов писать?</h3>
                  <p className="text-sm text-text-secondary mb-4">Выбери тему выше или проверь своё сочинение прямо сейчас</p>
                  <Link to="/checker">
                    <Button size="lg" className="shadow-primary">
                      Проверить сочинение
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* ===== STEP-BY-STEP TRAINER VIEW ===== */}
          {view === 'steps' && !currentStep && (
            <motion.div
              key="steps"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Progress */}
              <Card className="p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-text-primary">
                    {completedCount}/{totalSteps} шагов пройдено
                  </span>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-warm" />
                    <span className="text-xs font-mono font-bold text-primary">
                      +{LOCAL_STEPS.slice(0, completedCount).reduce((s, step) => s + (step.xp_reward || 0), 0)} XP
                    </span>
                  </div>
                </div>
                <ProgressBar value={completedCount} max={totalSteps} className="h-3" />
              </Card>

              {/* Steps list */}
              <div className="space-y-3">
                {LOCAL_STEPS.map((step, i) => {
                  const isCompleted = completedSteps.has(step.id)
                  const isLocked = i > 0 && !completedSteps.has(LOCAL_STEPS[i - 1]?.id) && !isCompleted
                  const isActive = currentStep?.id === step.id

                  return (
                    <motion.button
                      key={step.id}
                      onClick={() => !isLocked && openStep(step.id)}
                      disabled={isLocked}
                      whileHover={!isLocked ? { scale: 1.01, x: 4 } : {}}
                      whileTap={!isLocked ? { scale: 0.99 } : {}}
                      className={cn(
                        'w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 text-left border',
                        isActive
                          ? 'bg-gradient-to-r from-primary/10 to-warm/5 border-primary/30 shadow-md shadow-primary/10'
                          : isCompleted
                          ? 'bg-success/[0.03] border-success/20 hover:border-success/40 hover:shadow-sm'
                          : isLocked
                          ? 'bg-bg-elevated/30 border-border-default/50 opacity-50 cursor-not-allowed'
                          : 'bg-bg-elevated border-border-default hover:border-primary/20 hover:shadow-sm',
                      )}
                    >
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
            </motion.div>
          )}

          {/* ===== ACTIVE STEP EXERCISE ===== */}
          {view === 'steps' && currentStep && (
            <motion.div
              key="exercise"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, type: 'spring', stiffness: 300, damping: 30 }}
            >
              <Card className="p-6 mb-6">
                <button
                  onClick={() => { setCurrentStep(null); setFeedback(null); setView('steps') }}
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

        {/* Completion celebration */}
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
              <h3 className="text-2xl font-bold text-text-primary mb-2">Банк заданий пройден! 🎉</h3>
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
