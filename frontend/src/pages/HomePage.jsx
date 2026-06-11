import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Shield, FileText, RotateCcw, Camera, Clock, MessageSquare, Zap,
  ArrowRight, CheckCircle2, BarChart3, BookOpen, Star, Trophy,
  Flame, TrendingUp, Award, ChevronRight, Target, Sparkles,
} from 'lucide-react'
import { Card, Button, ProgressBar, Badge, StatCard } from '../components/ui'
import { cn } from '../lib/utils.js'

/* ============================================
   Animation Variants
   ============================================ */

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25 } },
}

/* ============================================
   Hero Section
   ============================================ */

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-bg-base min-h-[90vh] flex items-center">
      {/* Background grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
        backgroundSize: '48px 48px',
      }} />

      {/* Gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-success/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div variants={fadeInUp}>
            <Badge variant="accent" className="mb-8 px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI-платформа для подготовки к ЕГЭ 2026
            </Badge>
          </motion.div>

          {/* Title */}
          <motion.h1 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text-primary mb-6 leading-[1.1]">
            Проверь сочинение<br />
            <span className="bg-gradient-to-r from-accent-active via-accent to-accent-hover bg-clip-text text-transparent">
              Сдай на максимум
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p variants={fadeInUp} className="text-lg sm:text-xl text-text-secondary mb-10 max-w-2xl mx-auto leading-relaxed">
            AI-анализ по критериям ФИПИ. Точный разбор, персональные рекомендации, отслеживание прогресса. Всё в одном месте.
          </motion.p>

          {/* Buttons */}
          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/checker">
              <Button size="lg" className="min-w-[200px] shadow-lg shadow-accent/25 hover:shadow-accent/40">
                Начать проверку
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="lg" variant="secondary">
              Как это работает
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeInUp} className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-16 border-t border-border-default">
            {[
              { value: '50 000+', label: 'Проверок' },
              { value: '92%', label: 'Точность' },
              { value: '15 000+', label: 'Учеников' },
              { value: '+4.2', label: 'Рост баллов' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl sm:text-3xl font-bold font-mono text-text-primary">{stat.value}</p>
                <p className="text-sm text-text-tertiary mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ============================================
   How It Works
   ============================================ */

function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Загрузи текст',
      description: 'Вставь сочинение или загрузи фото рукописной работы — система распознает текст автоматически',
      icon: FileText,
    },
    {
      number: '02',
      title: 'Получи разбор',
      description: 'AI оценит по каждому критерию ФИПИ с цитатами из текста, конкретными ошибками и рекомендациями',
      icon: Shield,
    },
    {
      number: '03',
      title: 'Работай над ошибками',
      description: 'Исправь ошибки, загрузи новую версию — сравни баллы и увидишь свой прогресс',
      icon: RotateCcw,
    },
  ]

  return (
    <section className="py-24 bg-bg-elevated border-y border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="accent" className="mb-4">ПРОСТОЙ ПРОЦЕСС</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">Как это работает</h2>
          <p className="text-text-secondary max-w-xl mx-auto">Три простых шага от текста сочинения до высокого балла на ЕГЭ</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <Card hover className="p-8 h-full">
                {/* Step Number */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-accent-subtle flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-accent" />
                  </div>
                  <span className="text-xs font-mono text-accent uppercase tracking-widest">Шаг {step.number}</span>
                </div>

                <h3 className="text-xl font-semibold text-text-primary mb-3">{step.title}</h3>
                <p className="text-text-secondary leading-relaxed">{step.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   Features Bento Grid
   ============================================ */

function FeaturesSection() {
  const features = [
    {
      title: 'Проверка по критериям ФИПИ',
      description: 'Все 10 критериев задания 27. Цитаты из текста, пояснения, конкретные рекомендации.',
      icon: Shield,
      size: 'large',
    },
    {
      title: 'Отслеживание прогресса',
      description: 'Графики роста, тепловая карта ошибок, прогноз балла ЕГЭ.',
      icon: BarChart3,
      size: 'wide',
    },
    {
      title: 'Работа над ошибками',
      description: 'Загрузи исправленную версию — увидишь diff и рост баллов.',
      icon: RotateCcw,
      size: 'wide',
    },
    {
      title: 'OCR рукописного',
      description: 'Фотографируй — система распознает и проверит.',
      icon: Camera,
      size: 'small',
    },
    {
      title: 'Режим экзамена',
      description: 'Таймер 3.5 часа, реалистичные условия подготовки.',
      icon: Clock,
      size: 'small',
    },
    {
      title: 'AI-репетитор',
      description: 'Задай вопрос — получи ответ по своему сочинению.',
      icon: MessageSquare,
      size: 'small',
    },
    {
      title: 'Тренажёр',
      description: '10 шагов от проблемы до финального сочинения.',
      icon: BookOpen,
      size: 'small',
    },
  ]

  return (
    <section className="py-24 bg-bg-base">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="accent" className="mb-4">ВОЗМОЖНОСТИ</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">Всё для подготовки к ЕГЭ</h2>
          <p className="text-text-secondary max-w-xl mx-auto">Полный набор инструментов — от проверки до отслеживания прогресса</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, i) => {
            const isLarge = feature.size === 'large'
            const isWide = feature.size === 'wide'

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={cn(
                  isLarge && 'lg:col-span-2 lg:row-span-2',
                  isWide && 'lg:col-span-2',
                )}
              >
                <Card hover className={cn('h-full p-6', isLarge && 'bg-gradient-subtle')}>
                  <div className={cn('rounded-xl flex items-center justify-center mb-4', isLarge ? 'w-14 h-14' : 'w-10 h-10', 'bg-accent-subtle')}>
                    <feature.icon className={cn(isLarge ? 'w-7 h-7' : 'w-5 h-5', 'text-accent')} />
                  </div>
                  <h3 className={cn('font-semibold text-text-primary mb-2', isLarge ? 'text-xl' : 'text-base')}>
                    {feature.title}
                  </h3>
                  <p className={cn('text-text-secondary', isLarge ? 'text-base leading-relaxed' : 'text-sm')}>
                    {feature.description}
                  </p>
                  {isLarge && (
                    <Link to="/checker" className="inline-flex items-center gap-1.5 mt-6 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
                      Попробовать
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   Achievements Section
   ============================================ */

function AchievementsSection() {
  const achievements = [
    { icon: Star, name: 'Первый шаг', desc: 'Первая проверка', xp: 50, unlocked: true },
    { icon: Trophy, name: 'Практик', desc: '10 проверок', xp: 200, unlocked: true },
    { icon: Flame, name: 'На огне', desc: '7 дней подряд', xp: 150, unlocked: true },
    { icon: Award, name: 'Сильный', desc: '20+ баллов', xp: 250, unlocked: false },
    { icon: TrendingUp, name: 'Прорыв', desc: 'Улучшение на 5+', xp: 350, unlocked: false },
    { icon: Zap, name: 'Эксперт', desc: '22/22 баллов', xp: 500, unlocked: false },
  ]

  return (
    <section className="py-24 bg-bg-elevated border-y border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="accent" className="mb-4">МОТИВАЦИЯ</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">Зарабатывай XP и достижения</h2>
          <p className="text-text-secondary max-w-xl mx-auto">Каждая проверка, каждый шаг тренажёра приближает тебя к высокому баллу</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {achievements.map((ach, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
            >
              <Card hover className={cn('p-4 text-center', ach.unlocked ? 'border-accent/30' : 'opacity-60')}>
                <div className={cn('w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center', ach.unlocked ? 'bg-accent-subtle' : 'bg-bg-active')}>
                  <ach.icon className={cn('w-6 h-6', ach.unlocked ? 'text-accent' : 'text-text-tertiary')} />
                </div>
                <p className="text-sm font-semibold text-text-primary">{ach.name}</p>
                <p className="text-xs text-text-tertiary mt-1">{ach.desc}</p>
                <Badge variant={ach.unlocked ? 'success' : 'default'} className="mt-3">
                  +{ach.xp} XP
                </Badge>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   Pricing Section
   ============================================ */

function PricingSection() {
  const plans = [
    {
      name: 'Free',
      price: '0 ₽/мес',
      features: ['3 проверки/мес', 'Только русский язык', 'Базовая аналитика', 'Тренажёр'],
      cta: 'Начать бесплатно',
      ctaVariant: 'secondary',
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '199 ₽/мес',
      features: ['50 проверок/мес', 'Все предметы', 'Полная аналитика', 'AI-чат (50/день)', 'OCR рукописного', 'Diff-режим', 'Режим экзамена'],
      cta: 'Начать Pro',
      ctaVariant: 'primary',
      highlighted: true,
    },
    {
      name: 'Tutor',
      price: '499 ₽/мес',
      features: ['Безлимитные проверки', 'Все предметы', 'Полная + групповая аналитика', 'Безлимитный AI-чат', 'Панель студента', 'Кастомные рубрики', 'PDF-отчёты'],
      cta: 'Начать Tutor',
      ctaVariant: 'secondary',
      highlighted: false,
    },
  ]

  return (
    <section className="py-24 bg-bg-base">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="accent" className="mb-4">ТАРИФЫ</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">Выбери свой план</h2>
          <p className="text-text-secondary max-w-xl mx-auto">Начни бесплатно — обновись когда будешь готов</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.12 }}
            >
              <Card className={cn('p-6 h-full flex flex-col', plan.highlighted && 'border-accent border-2 relative')}>
                {plan.highlighted && (
                  <Badge variant="accent" className="absolute -top-3 left-1/2 -translate-x-1/2 px-3">
                    Популярный
                  </Badge>
                )}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-text-primary">{plan.name}</h3>
                  <p className="text-3xl font-bold font-mono text-text-primary mt-2">{plan.price}</p>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f, fi) => (
                    <li key={fi} className="flex items-center gap-3 text-sm text-text-secondary">
                      <CheckCircle2 className="w-4 h-4 text-score-perfect flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button variant={plan.ctaVariant} size="lg" className="w-full">
                  {plan.cta}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================
   CTA Section
   ============================================ */

function CTASection() {
  return (
    <section className="py-24 bg-gradient-hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary mb-4">
            Начни готовиться прямо сейчас
          </h2>
          <p className="text-text-secondary mb-8 max-w-xl mx-auto text-lg">
            Первая проверка бесплатно. Без регистрации. Проверь своё сочинение за 30 секунд.
          </p>
          <Link to="/checker">
            <Button size="lg" className="shadow-lg shadow-accent/25 hover:shadow-accent/40">
              Проверить сочинение
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

/* ============================================
   Home Page (all sections)
   ============================================ */

export function HomePage() {
  return (
    <div>
      <HeroSection />
      <HowItWorks />
      <FeaturesSection />
      <AchievementsSection />
      <PricingSection />
      <CTASection />
    </div>
  )
}