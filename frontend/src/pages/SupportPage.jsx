import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  Coffee,
  CreditCard,
  Smartphone,
  Copy,
  CheckCircle2,
  Sparkles,
  Gift,
  Star,
  ArrowRight,
  PartyPopper,
  Wallet,
  ChevronDown,
  ExternalLink,
  MessageCircle,
  Shield,
  Zap,
  TrendingUp,
} from 'lucide-react'
import { Card, Badge, Button } from '../components/ui'
import { cn } from '../lib/utils.js'

const fadeIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
}

/* ===== Animated Coffee Cup SVG ===== */
function CoffeeCupIcon({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      {/* Steam */}
      <motion.path
        d="M22 16 Q24 10 22 4"
        stroke="var(--warm)"
        strokeWidth="2"
        strokeLinecap="round"
        animate={{ y: [0, -3, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.path
        d="M32 14 Q34 8 32 2"
        stroke="var(--warm)"
        strokeWidth="2"
        strokeLinecap="round"
        animate={{ y: [0, -4, 0], opacity: [0.3, 0.9, 0.3] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }}
      />
      <motion.path
        d="M42 16 Q44 10 42 4"
        stroke="var(--warm)"
        strokeWidth="2"
        strokeLinecap="round"
        animate={{ y: [0, -3, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: 0.6 }}
      />
      {/* Cup body */}
      <rect x="14" y="22" width="36" height="28" rx="4" fill="var(--warm)" opacity="0.15" />
      <rect x="14" y="22" width="36" height="28" rx="4" stroke="var(--warm)" strokeWidth="2.5" fill="none" />
      {/* Coffee level */}
      <motion.rect
        x="16"
        y="32"
        width="32"
        height="16"
        rx="2"
        fill="var(--warm)"
        opacity="0.5"
        animate={{ y: [32, 30, 32], opacity: [0.5, 0.6, 0.5] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      {/* Handle */}
      <path d="M50 28 Q58 28 58 36 Q58 44 50 44" stroke="var(--warm)" strokeWidth="2.5" fill="none" />
      {/* Saucer */}
      <ellipse cx="32" cy="54" rx="22" ry="4" fill="var(--warm)" opacity="0.1" stroke="var(--warm)" strokeWidth="1.5" />
    </svg>
  )
}

/* ===== Premium Textured Progress Bar ===== */
function PremiumProgressBar({ current, goal }) {
  const pct = Math.min(100, Math.max(0, (current / goal) * 100))
  const [animatedPct, setAnimatedPct] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPct(pct), 200)
    return () => clearTimeout(timer)
  }, [pct])

  const remaining = goal - current

  return (
    <div className="space-y-4">
      {/* Main bar */}
      <div className="relative">
        {/* Glow behind */}
        <div
          className="absolute inset-0 rounded-2xl blur-xl opacity-40 transition-all duration-1000"
          style={{
            background: 'linear-gradient(135deg, #F97316, #EF4444, #F59E0B)',
            width: `${animatedPct}%`,
          }}
        />

        {/* Track */}
        <div className="relative h-12 sm:h-14 rounded-2xl overflow-hidden border border-border-default bg-bg-base">
          {/* Animated stripes texture */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: `repeating-linear-gradient(
                -45deg,
                transparent,
                transparent 6px,
                var(--text-primary) 6px,
                var(--text-primary) 7px
              )`,
              backgroundSize: '10px 10px',
            }}
          />

          {/* Fill with texture */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${animatedPct}%` }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
            className="absolute inset-y-0 left-0 rounded-2xl overflow-hidden"
            style={{
              background: `linear-gradient(135deg, #F97316 0%, #EF4444 30%, #F59E0B 60%, #F97316 100%)`,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -2px 4px rgba(0,0,0,0.15)',
            }}
          >
            {/* Diagonal stripes on fill */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `repeating-linear-gradient(
                  -45deg,
                  transparent,
                  transparent 8px,
                  rgba(255,255,255,0.3) 8px,
                  rgba(255,255,255,0.3) 10px
                )`,
                backgroundSize: '14px 14px',
                animation: 'stripe-move 1s linear infinite',
              }}
            />
            {/* Top highlight */}
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/20 to-transparent rounded-t-2xl" />
            {/* Sparkle particles */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white/60 rounded-full"
                  style={{
                    left: `${15 + i * 15}%`,
                    top: `${20 + (i % 3) * 25}%`,
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0.5, 1.2, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.4,
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 }}
              className="text-sm sm:text-base font-black tracking-tight drop-shadow-lg"
              style={{ color: animatedPct > 15 ? '#fff' : 'var(--text-primary)' }}
            >
              {current}₽ / {goal}₽
            </motion.span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="text-center p-3 rounded-xl border border-border-default bg-bg-elevated"
        >
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Собрано</p>
          <p className="text-lg font-black text-warm font-mono">{current}₽</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="text-center p-3 rounded-xl border border-border-default bg-bg-elevated"
        >
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Цель</p>
          <p className="text-lg font-black text-primary font-mono">{goal}₽</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="text-center p-3 rounded-xl border border-border-default bg-bg-elevated"
        >
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Осталось</p>
          <p className="text-lg font-black text-text-secondary font-mono">{remaining}₽</p>
        </motion.div>
      </div>
    </div>
  )
}

/* ===== Phone Transfer Card ===== */
function PhoneTransferCard() {
  const [copied, setCopied] = useState(false)
  const phone = '+79272158841'
  const bankName = 'Озон Банк'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phone)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = phone
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <motion.div variants={fadeIn}>
      <Card className="p-6 sm:p-8 relative overflow-hidden">
        {/* Decorative gradient orb */}
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br from-warm/10 to-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-warm to-error flex items-center justify-center shadow-lg"
              style={{ boxShadow: '0 8px 24px rgba(249,115,22,0.25)' }}
            >
              <Smartphone className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h3 className="text-lg font-bold text-text-primary">Перевод по номеру телефона</h3>
              <p className="text-sm text-text-secondary">{bankName}</p>
            </div>
          </div>

          {/* Phone number display */}
          <div className="relative mb-6">
            <div className="flex items-center gap-4 p-5 rounded-2xl border-2 border-warm/20 bg-gradient-to-r from-warm/5 to-transparent">
              <div className="flex-1">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1.5">Номер телефона</p>
                <p className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-text-primary">
                  +7 927 215 88 41
                </p>
              </div>
              <button
                onClick={handleCopy}
                className={cn(
                  'flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300',
                  copied
                    ? 'bg-success-subtle text-success border border-success/30'
                    : 'bg-gradient-primary text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'
                )}
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Скопировано!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Копировать
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Bank card visual */}
          <div className="relative mb-6">
            <div
              className="relative p-6 rounded-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)',
                boxShadow: '0 20px 60px rgba(15, 52, 96, 0.3), 0 8px 20px rgba(0,0,0,0.2)',
              }}
            >
              {/* Card texture */}
              <div
                className="absolute inset-0 opacity-5"
                style={{
                  backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%),
                                    radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 40%)`,
                }}
              />
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: `repeating-linear-gradient(
                    45deg,
                    transparent,
                    transparent 4px,
                    rgba(255,255,255,0.5) 4px,
                    rgba(255,255,255,0.5) 5px
                  )`,
                }}
              />

              <div className="relative z-10">
                {/* Top row */}
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <span className="text-white font-black text-xs">OZ</span>
                    </div>
                    <span className="text-white/80 text-sm font-semibold">{bankName}</span>
                  </div>
                  <CreditCard className="w-8 h-8 text-white/40" />
                </div>

                {/* Number */}
                <p className="text-white/90 text-base sm:text-lg font-mono tracking-[0.25em] mb-6">
                  •••• •••• •••• 8841
                </p>

                {/* Bottom row */}
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[9px] uppercase tracking-widest text-white/40 mb-1">Владелец</p>
                    <p className="text-white/80 text-sm font-semibold tracking-wider">СОТНИК</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] uppercase tracking-widest text-white/40 mb-1">Банк</p>
                    <p className="text-white/80 text-sm font-semibold">{bankName}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-text-tertiary mb-3 flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-warm" />
              Как перевести
            </p>
            {[
              { step: '1', text: 'Открой приложение Озон Банка или любого банка' },
              { step: '2', text: 'Нажми «Перевод по номеру телефона»' },
              { step: '3', text: 'Введи номер +7 927 215 88 41' },
              { step: '4', text: 'Укажи сумму и подтверди перевод' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3 p-3 rounded-xl bg-bg-base/50 border border-border-default/50">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-warm to-error flex items-center justify-center flex-shrink-0 text-white text-xs font-black">
                  {item.step}
                </div>
                <p className="text-sm text-text-secondary leading-relaxed pt-0.5">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

/* ===== Coffee Fund Card ===== */
function CoffeeFundCard() {
  return (
    <motion.div variants={fadeIn}>
      <Card className="p-6 sm:p-8 relative overflow-hidden border-warm/20">
        {/* Warm glow */}
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-warm/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          {/* Coffee cup animation */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CoffeeCupIcon className="w-24 h-24 sm:w-32 sm:h-32" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-4"
            >
              <h2 className="text-2xl sm:text-3xl font-black text-text-primary">
                Сотнику на кофе
              </h2>
              <p className="mt-2 text-base text-text-secondary max-w-sm mx-auto leading-relaxed">
                Каждый рубль — это глоток бодрости для нашего учителя.
                Помоги проекту развиваться — угости Сотника Илью чашечкой кофе! ☕
              </p>
            </motion.div>
          </div>

          {/* Fun facts about coffee */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {[
              { emoji: '☕', title: '1 эспрессо', price: '50₽', desc: 'Быстрый заряд энергии' },
              { emoji: '🧋', title: '1 капучино', price: '100₽', desc: 'Код пишется сам' },
              { emoji: '🫶', title: '1 латте', price: '150₽', desc: 'Новая фича за ночь' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.15 }}
                className="p-4 rounded-xl border border-border-default bg-bg-base/50 text-center hover:border-warm/30 hover:bg-warm/[0.02] transition-all cursor-default group"
              >
                <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">{item.emoji}</span>
                <p className="text-sm font-bold text-text-primary">{item.title}</p>
                <p className="text-lg font-black text-warm font-mono mt-1">{item.price}</p>
                <p className="text-[11px] text-text-tertiary mt-1">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Motivational text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="p-4 rounded-xl bg-gradient-to-r from-warm/5 via-primary/5 to-accent/5 border border-border-default/50 text-center"
          >
            <p className="text-sm text-text-secondary leading-relaxed">
              <Sparkles className="w-4 h-4 inline text-warm mb-0.5" />{' '}
              <span className="font-semibold text-text-primary">АнтиСлив</span> — бесплатный проект, созданный учениками для учеников.
              Ваша поддержка помогает оплачивать серверы, API и, конечно, кофе для Сотника Ильи 💛
            </p>
          </motion.div>
        </div>
      </Card>
    </motion.div>
  )
}

/* ===== Supporters Ticker ===== */
function SupportersTicker() {
  const messages = [
    '☕ Аноним — 50₽ — «На эспрессо!»',
    '🧋 Ученик2026 — 100₽ — «Код пишется сам!»',
    '🫶 Поддержка — 30₽ — «Молодцы!»',
    '⭐ ЕГЭ-2026 — 20₽ — «Спасибо за проект»',
  ]

  return (
    <motion.div variants={fadeIn}>
      <Card className="p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
          <MessageCircle className="w-4 h-4 text-warm" />
          Лента поддержки
          <Badge variant="warm" className="ml-auto">Добро</Badge>
        </h3>

        <div className="space-y-2">
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 2 + i * 0.3 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-bg-base/50 border border-border-default/50 text-sm text-text-secondary"
            >
              <span className="text-base">{msg.split(' — ')[0]}</span>
              <span className="flex-1">{msg.split(' — ').slice(1).join(' — ')}</span>
            </motion.div>
          ))}
        </div>

        <p className="text-[11px] text-text-tertiary text-center mt-4 italic">
          Станьте первым реальным спонсором — переведите любую сумму! 🙌
        </p>
      </Card>
    </motion.div>
  )
}

/* ===== FAQ Section ===== */
function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      q: 'Куда идут деньги?',
      a: 'Все средства направляются на развитие проекта: оплата серверов, API Gemini, домена. А ещё немного на кофе Сотнику Илье ☕',
    },
    {
      q: 'Можно перевести из любого банка?',
      a: 'Да! Перевод по номеру телефона работает между любыми банками РФ. Карта привязана к Озон Банку.',
    },
    {
      q: 'Минимальная сумма перевода?',
      a: 'Любая комфортная сумма — даже 10₽ уже поддержка! Никаких обязательств.',
    },
    {
      q: 'Проект действительно бесплатный?',
      a: 'Да, АнтиСлив полностью бесплатен для всех пользователей. Поддержка добровольная и никак не влияет на доступ к функциям.',
    },
  ]

  return (
    <motion.div variants={fadeIn}>
      <Card className="p-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-5">
          <Shield className="w-4 h-4 text-primary" />
          Частые вопросы
        </h3>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-border-default overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-bg-active/50 transition-colors"
              >
                <span className="text-sm font-medium text-text-primary">{faq.q}</span>
                <motion.div
                  animate={{ rotate: openIndex === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-4 h-4 text-text-tertiary" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm text-text-secondary leading-relaxed">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}

/* ===== Thank You Message ===== */
function ThankYouSection() {
  return (
    <motion.div variants={fadeIn}>
      <Card gradient className="p-8 text-center relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-warm/5 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-block mb-4"
        >
          <PartyPopper className="w-12 h-12 text-warm mx-auto" />
        </motion.div>

        <h3 className="text-xl font-bold text-text-primary mb-2">
          Спасибо, что вы с нами!
        </h3>
        <p className="text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
          Каждый рубль поддержки — это мотивация делать АнтиСлив ещё лучше.
          Проект живёт благодаря вашей энергии и доверию.
        </p>

        <div className="flex flex-wrap gap-2 justify-center mt-6">
          {['Бесплатно', 'Без рекламы', 'Для учеников', 'Открытый код'].map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary">
              <CheckCircle2 className="w-3 h-3 text-success" />
              {tag}
            </span>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}

/* ===== MAIN PAGE ===== */
export function SupportPage() {
  const currentAmount = 0
  const goalAmount = 200

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
    >
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <motion.div variants={fadeIn} className="text-center mb-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-warm to-error shadow-lg mb-6"
            style={{ boxShadow: '0 12px 32px rgba(249,115,22,0.3)' }}
          >
            <Heart className="w-8 h-8 text-white" />
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-black text-text-primary mb-3">
            Поддержи проект
          </h1>
          <p className="text-base text-text-secondary max-w-lg mx-auto leading-relaxed">
            АнтиСлив — бесплатный образовательный проект. Помоги нам развиваться
            и покорять новые вершины ЕГЭ-подготовки!
          </p>
        </motion.div>

        {/* Progress bar section */}
        <motion.div variants={fadeIn}>
          <Card className="p-6 sm:p-8 border-warm/15 relative overflow-hidden">
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-warm/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warm to-error flex items-center justify-center shadow-md">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-text-primary">Сбор на развитие</h3>
                  <p className="text-xs text-text-secondary">Серверы, API, кофе Сотнику Илье</p>
                </div>
                <Badge variant="warm" className="ml-auto flex-shrink-0">
                  <Gift className="w-3 h-3" />
                  {Math.round((currentAmount / goalAmount) * 100)}%
                </Badge>
              </div>

              <PremiumProgressBar current={currentAmount} goal={goalAmount} />
            </div>
          </Card>
        </motion.div>

        {/* Coffee fund card */}
        <CoffeeFundCard />

        {/* Phone transfer */}
        <PhoneTransferCard />

        {/* Supporters */}
        <SupportersTicker />

        {/* FAQ */}
        <FAQSection />

        {/* Thank you */}
        <ThankYouSection />
      </div>
    </motion.div>
  )
}
