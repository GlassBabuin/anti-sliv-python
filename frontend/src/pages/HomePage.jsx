import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  MessageSquare,
  RotateCcw,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
  MapPin,
  GraduationCap,
  Users,
  Brain,
} from 'lucide-react'

import { Badge, Button, Card, ProgressBar } from '../components/ui'
import { cn } from '../lib/utils.js'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}

/* ===== HERO — honest, no fake numbers ===== */
function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <motion.div variants={stagger} initial="hidden" animate="visible">
            <motion.div variants={fadeUp}>
              <Badge variant="primary" className="px-4 py-2 text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                Проект из Самары • AI на базе Gemini
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-8 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl lg:leading-[1.08]"
            >
              Проверяй сочинение
              <span className="block mt-2 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient-shift_6s_ease_infinite]">
                по критериям ФИПИ
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary">
              AI анализирует твоё сочинение по всем 10 критериям ЕГЭ. Показывает где теряются баллы, какие ошибки исправить, и как расти от проверки к проверке. Без вранья — только честная обратная связь.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link to="/checker">
                <Button size="lg" className="min-w-[240px]">
                  Начать проверку
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/criteria">
                <Button size="lg" variant="secondary" className="min-w-[240px]">
                  <BookOpen className="w-4 h-4" />
                  Критерии ФИПИ
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-12 flex flex-wrap gap-3">
              {[
                { icon: Brain, label: 'Google Gemini AI' },
                { icon: MapPin, label: 'Самара' },
                { icon: GraduationCap, label: 'Для ЕГЭ 2026' },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated/50 px-4 py-2 text-xs font-medium text-text-secondary">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                  {label}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* Product Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden lg:block"
          >
            <div className="relative rounded-3xl border border-border-default bg-bg-elevated p-6 shadow-xl">
              {/* Mock checker UI */}
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-error/60" />
                <div className="w-3 h-3 rounded-full bg-warning/60" />
                <div className="w-3 h-3 rounded-full bg-success/60" />
                <span className="ml-3 text-xs text-text-tertiary font-mono">anti-sliv.ru/checker</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="rounded-xl border border-border-default bg-bg-base p-3">
                    <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Предмет</p>
                    <p className="text-sm font-medium text-text-primary">Русский язык</p>
                  </div>
                  <div className="rounded-xl border border-border-default bg-bg-base p-3">
                    <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Тема</p>
                    <p className="text-sm text-text-secondary leading-relaxed">Ответственность человека за собственные поступки</p>
                  </div>
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">Готовность</span>
                      <span className="text-sm font-bold font-mono text-text-primary">82%</span>
                    </div>
                    <ProgressBar value={18} max={22} className="h-2" />
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    ['K1', 1, 1, 'Формулировка проблемы'],
                    ['K2', 2, 5, 'Комментарий'],
                    ['K4', 0, 3, 'Аргументация'],
                    ['K7', 3, 3, 'Орфография'],
                    ['K8', 2, 3, 'Пунктуация'],
                  ].map(([id, score, max, name]) => (
                    <div key={id} className="flex items-center gap-2 rounded-lg border border-border-default bg-bg-base px-3 py-2">
                      <span className="text-[10px] font-mono font-bold text-text-tertiary w-6">{id}</span>
                      <span className="text-xs text-text-secondary flex-1 truncate">{name}</span>
                      <Badge variant={score === max ? 'success' : score > 0 ? 'warning' : 'error'}>
                        {score}/{max}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating card */}
            <div className="absolute -right-4 -bottom-6 rounded-2xl border border-success/20 bg-bg-floating p-4 shadow-lg backdrop-blur-xl max-w-[200px]">
              <p className="text-[10px] uppercase tracking-widest text-success font-semibold">Рост</p>
              <p className="mt-1 text-xl font-bold text-text-primary">+2 балла</p>
              <p className="text-xs text-text-tertiary mt-1">за последнюю версию</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ===== FEATURES BENTO ===== */
function FeaturesSection() {
  const features = [
    {
      title: 'Проверка по критериям ФИПИ',
      description: 'Все 10 критериев задания 27. Цитаты из текста, пояснения, приоритет исправлений по влиянию на балл.',
      icon: Shield,
      className: 'lg:col-span-2 lg:row-span-2',
      large: true,
    },
    {
      title: 'Отслеживание прогресса',
      description: 'Графики роста, тепловая карта ошибок, серия дней, прогноз балла ЕГЭ.',
      icon: TrendingUp,
    },
    {
      title: 'Работа над ошибками',
      description: 'Загрузи исправленную версию — увидишь diff и рост баллов по критериям.',
      icon: RotateCcw,
    },
    {
      title: 'OCR рукописного текста',
      description: 'Фотографируй — система распознает и проверит.',
      icon: Camera,
    },
    {
      title: 'Режим экзамена',
      description: 'Таймер 3.5 часа, автосохранение, реалистичные условия.',
      icon: Clock,
    },
    {
      title: 'AI-репетитор',
      description: 'Сократический метод: задаёт вопросы, не пишет за тебя.',
      icon: MessageSquare,
    },
    {
      title: 'Банк заданий',
      description: '10 шагов от формулировки проблемы до финального сочинения.',
      icon: BookOpen,
    },
    {
      title: '5 предметов',
      description: 'Русский, литература, обществознание, история, английский.',
      icon: Layers,
    },
  ]

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-16">
        <div className="text-center space-y-4">
          <Badge variant="primary" className="px-4 py-2">Возможности</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Всё для подготовки к ЕГЭ в одном месте
          </h2>
          <p className="max-w-2xl mx-auto text-base text-text-secondary leading-relaxed">
            Не просто проверка — полная система подготовки. От первой проверки до максимального балла.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className={f.className}
            >
              <Card hover className={cn('h-full p-6 group', f.className)}>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary mb-5 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className={cn('font-bold text-text-primary', f.large ? 'text-2xl' : 'text-lg')}>
                  {f.title}
                </h3>
                <p className={cn('mt-3 text-text-secondary leading-relaxed', f.large ? 'text-base' : 'text-sm')}>
                  {f.description}
                </p>
                {f.large && (
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {['Баллы по каждому критерию', 'Цитаты из текста с пояснениями', 'Приоритет исправлений', 'Анти-шаблонная проверка'].map(item => (
                      <div key={item} className="rounded-xl border border-border-default bg-bg-base px-4 py-3 text-sm text-text-secondary">
                        {item}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== HOW IT WORKS ===== */
function WorkflowSection() {
  const steps = [
    {
      num: '01',
      title: 'Загрузи текст',
      description: 'Вставь сочинение или загрузи фото рукописной работы. Выбери предмет и тип задания.',
      icon: FileText,
      color: 'text-primary bg-primary-subtle',
    },
    {
      num: '02',
      title: 'Получи разбор',
      description: 'AI оценит по каждому критерию ФИПИ. Покажет где именно теряются баллы и почему.',
      icon: Target,
      color: 'text-success bg-success-subtle',
    },
    {
      num: '03',
      title: 'Работай над ошибками',
      description: 'Увидишь конкретные ошибки. Исправь, загрузи снова — сравни рост по критериям.',
      icon: Zap,
      color: 'text-warm bg-warm-subtle',
    },
  ]

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8 border-t border-b border-border-default bg-bg-elevated/40">
      <div className="mx-auto max-w-7xl">
        <div className="text-center space-y-4 mb-16">
          <Badge variant="success" className="px-4 py-2">Как это работает</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Три шага к максимальному баллу
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <Card className="p-8 text-center h-full relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-primary opacity-20" />
                <div className={cn('w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center', step.color)}>
                  <step.icon className="w-7 h-7" />
                </div>
                <div className="text-5xl font-extrabold font-mono text-bg-active mb-4">{step.num}</div>
                <h3 className="text-xl font-bold text-text-primary mb-3">{step.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{step.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ===== HONEST ABOUT SECTION ===== */
function AboutSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-16">
        <div className="text-center space-y-4">
          <Badge variant="accent" className="px-4 py-2">О проекте</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Честно о возможностях
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="p-6 h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">Что умеем</h3>
              </div>
              <ul className="space-y-2">
                {[
                  'Проверка по всем 10 критериям ФИПИ',
                  'Поддержка 5 предметов ЕГЭ',
                  'OCR рукописного текста по фото',
                  'Режим экзамена с таймером',
                  'AI-репетитор (Сократический метод)',
                  'Банк заданий с 10 пошаговыми упражнениями',
                  'Казино E-баллов для развлечения',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <Card className="p-6 h-full border-warning/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-warning" />
                </div>
                <h3 className="text-lg font-bold text-text-primary">Ограничения</h3>
              </div>
              <ul className="space-y-2">
                {[
                  'AI может дать неточную оценку',
                  'Проверка приблизительная, не заменяет эксперта',
                  'API может быть временно недоступен',
                  'Результат зависит от качества текста',
                  'Проект не заменяет учителя или репетитора',
                  'Казино — только для развлечения (E-баллы не настоящие)',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                    <Sparkles className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ===== CTA ===== */
function CTASection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-3xl border border-border-default bg-gradient-hero p-12 text-center shadow-xl">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-primary/10 rounded-full blur-[80px]" />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Начни готовиться прямо сейчас
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-lg text-text-secondary leading-relaxed">
              Первая проверка бесплатно. Без регистрации. Загрузи текст — увидишь результат за 30 секунд.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link to="/checker">
                <Button size="lg" className="min-w-[260px]">
                  Проверить сочинение
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ===== MAIN EXPORT ===== */
export function HomePage() {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
      <WorkflowSection />
      <AboutSection />
      <CTASection />
    </div>
  )
}
