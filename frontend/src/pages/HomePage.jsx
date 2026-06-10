import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Layers3,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'

import { Badge, Button, Card, ProgressBar } from '../components/ui'
import { cn } from '../lib/utils.js'

const fadeInUp = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
}

function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  const alignClass = align === 'left' ? 'text-left items-start' : 'text-center items-center'
  return (
    <div className={cn('flex flex-col gap-4', alignClass)}>
      <Badge variant="accent" className="px-4 py-1.5">{eyebrow}</Badge>
      <div className="max-w-3xl space-y-3">
        <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">{title}</h2>
        <p className="text-base leading-relaxed text-text-secondary sm:text-lg">{description}</p>
      </div>
    </div>
  )
}

function ProductShell() {
  const criteria = [
    ['K1', 1, 1],
    ['K2', 2, 3],
    ['K3', 1, 1],
    ['K4', 1, 2],
    ['K5', 2, 2],
  ]

  return (
    <div className="relative mx-auto max-w-[640px]">
      <div className="absolute -left-10 top-8 hidden rounded-2xl border border-white/10 bg-bg-floating/80 px-4 py-3 shadow-[0_30px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl lg:block">
        <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Совпадение с критериями</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">18 / 22</p>
        <div className="mt-3 flex items-center gap-2 text-xs text-score-perfect">
          <TrendingUp className="h-3.5 w-3.5" />
          +2 за последнюю версию
        </div>
      </div>

      <div className="absolute -right-8 bottom-8 hidden max-w-[220px] rounded-2xl border border-border-default bg-bg-floating/92 p-4 shadow-[0_26px_70px_rgba(0,0,0,0.3)] backdrop-blur-2xl lg:block">
        <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">AI tutor note</p>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">
          Сильная база уже есть. Следующий рост — комментарий к проблеме и аргументация без шаблонов.
        </p>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#08080c] shadow-[0_40px_120px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-2 border-b border-white/6 bg-white/[0.03] px-5 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/12" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/8" />
          <div className="ml-4 flex-1 rounded-full border border-white/8 bg-black/20 px-3 py-1 text-[11px] text-text-tertiary">
            anti-sliv.ru/checker
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[220px_1fr]">
          <aside className="border-b border-white/6 bg-white/[0.02] p-5 lg:border-b-0 lg:border-r">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Предмет</p>
                <p className="mt-2 text-sm font-medium text-text-primary">Русский язык</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Тема</p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Ответственность человека за последствия своих поступков
                </p>
              </div>
              <div className="space-y-2 rounded-2xl border border-white/8 bg-black/18 p-4">
                <div className="flex items-center justify-between text-xs text-text-tertiary">
                  <span>Готовность</span>
                  <span className="font-mono text-text-primary">82%</span>
                </div>
                <ProgressBar value={18} max={22} className="h-2" />
              </div>
            </div>
          </aside>

          <div className="space-y-5 p-5 lg:p-6">
            <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Разбор текста</p>
                    <h3 className="mt-1 text-lg font-semibold text-text-primary">Ключевые замечания</h3>
                  </div>
                  <Badge variant="success">ФИПИ</Badge>
                </div>
                <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
                  <p>
                    Проблема сформулирована чётко, но комментарий к проблеме не раскрыт через два полноценных
                    примера-иллюстрации.
                  </p>
                  <p>
                    Позиция автора угадывается, однако не названа прямо. Из-за этого падают K2 и K3.
                  </p>
                  <p>
                    Для K4 нужен конкретный аргумент из литературы, а не общий тезис о важности темы.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/6 bg-white/[0.03] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-text-primary">Критерии</h3>
                  <span className="text-xs uppercase tracking-[0.16em] text-text-tertiary">Top 5</span>
                </div>
                <div className="space-y-3">
                  {criteria.map(([id, score, max]) => (
                    <div key={id} className="space-y-1.5 rounded-xl border border-white/6 bg-black/18 p-3">
                      <div className="flex items-center justify-between text-sm text-text-secondary">
                        <span>{id}</span>
                        <span className="font-mono text-text-primary">{score}/{max}</span>
                      </div>
                      <ProgressBar value={score} max={max} className="h-1.5" variant={score === max ? 'success' : score > 0 ? 'warning' : 'error'} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                ['Следующий шаг', 'Добавить два примера из текста и объяснить связь между ними.'],
                ['Аргумент', 'Подобрать литературный пример, который подтверждает личную позицию.'],
                ['Фокус', 'Сделать текст менее мета-комментирующим и более аналитическим.'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/6 bg-black/18 p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">{label}</p>
                  <p className="mt-2 text-sm leading-relaxed text-text-primary">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroSection() {
  const proof = [
    ['50 000+', 'проверок'],
    ['92%', 'совпадение с экспертами'],
    ['15 000+', 'учеников'],
    ['+4.2', 'средний рост балла'],
  ]

  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-12">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-2xl">
          <motion.div variants={fadeInUp}>
            <Badge variant="accent" className="px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Премиальная AI-подготовка к ЕГЭ
            </Badge>
          </motion.div>

          <motion.div variants={fadeInUp} className="mt-6 space-y-6">
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-[64px] lg:leading-[1.02]">
              Проверяй сочинение
              <span className="block text-transparent bg-gradient-to-r from-text-primary via-accent-hover to-accent bg-clip-text">
                как строгий эксперт.
              </span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
              Реальный продуктовый интерфейс, проверка по критериям, заметный рост после каждой версии и чистый dark-first UX без шаблонного визуального шума.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/checker">
              <Button size="lg" className="min-w-[220px] shadow-[0_24px_60px_rgba(124,58,237,0.24)]">
                Начать проверку
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="secondary" className="min-w-[220px]">
                Посмотреть прогресс
              </Button>
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp} className="mt-10 grid grid-cols-2 gap-4 border-t border-border-default pt-8 sm:grid-cols-4">
            {proof.map(([value, label]) => (
              <div key={label} className="space-y-1">
                <p className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{value}</p>
                <p className="text-sm text-text-tertiary">{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div variants={fadeInUp} initial="hidden" animate="visible">
          <ProductShell />
        </motion.div>
      </div>
    </section>
  )
}

function TrustStrip() {
  const items = [
    { label: 'Темы и типы работ', icon: Layers3 },
    { label: 'Подробный критерийный разбор', icon: Target },
    { label: 'Экран роста и истории попыток', icon: BarChart3 },
    { label: 'AI tutor без переписывания за ученика', icon: MessageSquare },
  ]

  return (
    <section className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-border-default bg-bg-elevated/92 p-4 shadow-[0_30px_70px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-border-default/70 bg-bg-base/70 px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <item.icon className="h-4 w-4" />
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      title: 'Критерии, цитаты, приоритет ошибок',
      description: 'Интерфейс показывает не только баллы, но и причину снижения по каждому критерию, фрагмент текста и следующий полезный шаг.',
      icon: Shield,
      className: 'lg:col-span-2 lg:row-span-2',
      large: true,
    },
    {
      title: 'Тема, предмет, тип работы',
      description: 'Перед проверкой можно задать контекст: русский, литература, история, обществознание или английский.',
      icon: Layers3,
    },
    {
      title: 'Работа над версиями',
      description: 'После редактирования можно сравнить рост по критериям, а не просто увидеть новый общий балл.',
      icon: RotateCcw,
    },
    {
      title: 'OCR рукописного текста',
      description: 'Фото → распознавание → проверка по тем же правилам.',
      icon: Camera,
    },
    {
      title: 'Экзаменационный режим',
      description: 'Таймер, автосохранение, дисциплина, реальное ощущение контрольной попытки.',
      icon: Clock3,
    },
    {
      title: 'Аналитика роста',
      description: 'График баллов, streak, heatmap ошибок и персональный план действий.',
      icon: TrendingUp,
      className: 'lg:col-span-2',
    },
  ]

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-16">
        <SectionHeading
          eyebrow="Продукт"
          title="Интерфейс, который показывает реальную работу, а не обещания"
          description="Лучшие SaaS-референсы сегодня ведут с продуктом и реальным UI, а не со стоковыми иллюстрациями. Мы идём тем же путём: больше интерфейса, меньше декоративного шума."
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card
              key={feature.title}
              hover
              className={cn(
                'group relative overflow-hidden border-white/6 bg-bg-elevated/85 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.22)]',
                feature.className
              )}
            >
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/18 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative z-10 flex h-full flex-col">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/8 bg-accent/10 text-accent">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className={cn('text-lg font-semibold tracking-tight text-text-primary', feature.large && 'max-w-sm text-2xl')}>{feature.title}</h3>
                <p className={cn('mt-3 text-sm leading-relaxed text-text-secondary', feature.large && 'max-w-xl text-base')}>
                  {feature.description}
                </p>
                {feature.large ? (
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {[
                      'Баллы по каждому критерию',
                      'Фрагменты текста без переписывания за ученика',
                      'Приоритет рекомендаций по влиянию на рост',
                      'Анти-шаблонная проверка и риски AI-текста',
                    ].map((item) => (
                      <div key={item} className="rounded-2xl border border-white/6 bg-black/16 px-4 py-3 text-sm text-text-secondary">
                        {item}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function WorkflowSection() {
  const steps = [
    {
      step: '01',
      title: 'Выбери контекст работы',
      description: 'Предмет, тип сочинения, тема и текст — всё задаётся до проверки, чтобы AI смотрел работу именно как экзаменационную попытку.',
    },
    {
      step: '02',
      title: 'Получи строгий разбор',
      description: 'Сервис показывает, где именно снижается балл, какой критерий не закрыт и какой шаг даст наибольший прирост.',
    },
    {
      step: '03',
      title: 'Исправь и проверь версию',
      description: 'После доработки можно пройти цикл ещё раз и увидеть не только новый балл, но и изменившуюся структуру ошибок.',
    },
  ]

  return (
    <section className="border-y border-border-default bg-bg-elevated/60 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <SectionHeading
          eyebrow="Как это работает"
          title="Сначала структура, затем смысл, затем рост по критериям"
          description="Лендинги высокого уровня сейчас выигрывают за счёт понятной структуры: ясный workflow, одна главная CTA и продуктовый визуал рядом с ней."
          align="left"
        />

        <div className="space-y-4">
          {steps.map((step) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="rounded-[24px] border border-border-default bg-bg-base/86 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-sm font-semibold text-accent">
                  {step.step}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-text-primary">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProofSection() {
  const metrics = [
    { title: 'Точная визуальная иерархия', text: 'Главное — продукт и результат проверки. Второстепенное — поясняющие детали и действия.' },
    { title: 'Повтор одной ключевой CTA', text: 'Проверка сочинения повторяется в hero, середине страницы и финальном блоке.' },
    { title: 'Больше реального UI', text: 'Мы показываем продукт в действии, а не пытаемся продать его абстрактными иллюстрациями.' },
  ]

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeading
          eyebrow="Почему это выглядит сильнее"
          title="Сдержанный продуктовый дизайн вместо шумного AI-лендинга"
          description="Референсы уровня Linear, Vercel и Stripe повторяют одни и те же решения: реальный продуктовый визуал, ясная иерархия, бóльшая роль типографики и повтор ключевого действия на странице."
        />

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="overflow-hidden border-white/8 bg-bg-elevated/90 p-0 shadow-[0_30px_80px_rgba(0,0,0,0.28)]">
            <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-6 p-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  <Target className="h-3.5 w-3.5" />
                  Проверка по критериям
                </div>
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-text-primary">Одна страница — одно сильное обещание</h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary">
                    Вся первая часть страницы сфокусирована на одном: показать, что продукт действительно умеет проверять сочинение по критериям и доводить до заметного роста.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <div key={metric.title} className="rounded-2xl border border-border-default bg-bg-base/70 p-4">
                      <p className="text-sm font-medium text-text-primary">{metric.title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-text-tertiary">{metric.text}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-white/6 bg-white/[0.03] p-7 md:border-l md:border-t-0">
                <div className="rounded-[24px] border border-white/6 bg-black/18 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Outcome panel</p>
                      <p className="mt-1 text-xl font-semibold text-text-primary">Подготовка без визуального шума</p>
                    </div>
                    <Trophy className="h-5 w-5 text-accent" />
                  </div>
                  <div className="space-y-3">
                    {[
                      'Чёткий ввод данных перед проверкой',
                      'Полные комментарии без обрезания текста',
                      'Строгая ротация ключей и устойчивость Gemini-маршрута',
                      'Светлая и тёмная тема без визуального распада',
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/6 bg-bg-base/60 px-4 py-3 text-sm text-text-secondary">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-score-perfect" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const plans = [
    {
      name: 'Free',
      price: '0 ₽ / мес',
      note: 'Для первых проверок и знакомства с интерфейсом',
      features: ['3 проверки в месяц', 'Русский язык', 'Базовый dashboard'],
      featured: false,
    },
    {
      name: 'Pro',
      price: '199 ₽ / мес',
      note: 'Основной режим для интенсивной подготовки',
      features: ['50 проверок', 'Все предметы', 'AI tutor', 'Diff, OCR, exam mode'],
      featured: true,
    },
    {
      name: 'Tutor',
      price: '499 ₽ / мес',
      note: 'Для репетиторов и групповой работы',
      features: ['Безлимитные проверки', 'Групповая аналитика', 'Расширенная отчётность'],
      featured: false,
    },
  ]

  return (
    <section className="border-y border-border-default bg-bg-elevated/60 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-14">
        <SectionHeading
          eyebrow="Тарифы"
          title="Простая тарифная сетка без декоративного шума"
          description="Сильные SaaS-страницы не усложняют тарифы. Один акцентный план, понятные ограничения и те функции, которые реально объясняют разницу между режимами."
        />

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={cn(
                'relative overflow-hidden border-white/8 bg-bg-base/86 p-7 shadow-[0_24px_60px_rgba(0,0,0,0.2)]',
                plan.featured && 'border-accent/40 bg-gradient-subtle'
              )}
            >
              {plan.featured ? (
                <div className="absolute right-5 top-5 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
                  Recommended
                </div>
              ) : null}
              <div>
                <h3 className="text-xl font-semibold text-text-primary">{plan.name}</h3>
                <p className="mt-3 text-3xl font-bold tracking-tight text-text-primary">{plan.price}</p>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">{plan.note}</p>
              </div>
              <div className="mt-8 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3 text-sm text-text-secondary">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-score-perfect" />
                    {feature}
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button variant={plan.featured ? 'primary' : 'secondary'} size="lg" className="w-full">
                  {plan.featured ? 'Выбрать Pro' : 'Подробнее'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-gradient-hero p-8 shadow-[0_36px_120px_rgba(0,0,0,0.34)] sm:p-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge variant="accent" className="px-4 py-1.5">Финальный шаг</Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Начни с одной проверки — и посмотри, где реально теряются баллы.
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">
              Первая ценность продукта — в ясности: какие критерии не закрыты, что исправлять первым и какой следующий шаг даёт максимальный рост.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link to="/checker">
              <Button size="lg" className="min-w-[220px] shadow-[0_22px_60px_rgba(124,58,237,0.22)]">
                Проверить сочинение
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="secondary" className="min-w-[220px]">
                Открыть dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <div>
      <HeroSection />
      <TrustStrip />
      <FeaturesSection />
      <WorkflowSection />
      <ProofSection />
      <PricingSection />
      <CTASection />
    </div>
  )
}
