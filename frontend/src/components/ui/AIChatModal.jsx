import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { create } from 'zustand'
import {
  X, Send, Bot, User, Sparkles, Loader2, Brain, BookOpen,
  Lightbulb, GraduationCap, MessageCircle, Minimize2, Maximize2, ArrowDown, Gem,
} from 'lucide-react'
import { cn } from '../../lib/utils.js'
import { useCasinoStore } from '../../stores/casinoStore.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

// Global chat state store — persists across navigation
const useChatStore = create((set, get) => ({
  messages: [
    {
      role: 'assistant',
      content: 'Привет! 👋 Я AI-репетитор — помогаю с русским, литературой, обществознанием, историей и английским. Задай вопрос, и я помогу разобраться (но отвечать за тебя не буду — так ты научишься сам!).',
    },
  ],
  loading: false,

  addMessage: (msg) => set(s => ({ messages: [...s.messages, msg] })),
  setLoading: (loading) => set({ loading }),

  send: async (question) => {
    if (!question?.trim()) return
    const userMsg = { role: 'user', content: question.trim() }
    const prevMessages = get().messages
    set(s => ({ messages: [...s.messages, userMsg], loading: true }))
    try {
      // Send last 10 messages as history for context
      const chatHistory = prevMessages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch(`${API_BASE}/api/v1/chat/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          chat_history: chatHistory,
        }),
      })
      let data
      try { data = await res.json() } catch { data = {} }
      const answer = data?.answer || data?.detail || null
      if (answer) {
        set(s => ({
          messages: [...s.messages, { role: 'assistant', content: answer }],
          loading: false,
        }))
      } else {
        throw new Error('Empty response')
      }
    } catch {
      // Smart fallback — context-aware local responses
      const q = question.toLowerCase()
      let fallback
      if (q.includes('к2') || q.includes('комментарий')) {
        fallback = 'К2 — комментарий к проблеме (макс. 5 баллов). Нужно: 2 примера из текста + пояснения + связь между ними. Покажи свой комментарий — разберём чего не хватает!'
      } else if (q.includes('к1') || q.includes('проблем')) {
        fallback = 'К1 — формулировка проблемы (1 балл). Используй «Автор поднимает проблему…» или «В тексте рассматривается проблема…». Какая проблема в твоём тексте?'
      } else if (q.includes('аргумент') || q.includes('к4')) {
        fallback = 'К4 — собственная позиция (макс. 3 балла). Нужен аргумент из литературы, истории или науки. Аргумент из быта — максимум 1 балл. Какой аргумент используешь?'
      } else if (q.includes('структур') || q.includes('план') || q.includes('как писать')) {
        fallback = 'Структура сочинения: 1) Проблема 2) Комментарий (2 примера+связь) 3) Позиция автора 4) Своя позиция+аргумент 5) Вывод. С каким пунктом помочь?'
      } else {
        const fallbacks = [
          'Хороший вопрос! Уточни: объяснить правило, помочь с сочинением или разобрать ошибку?',
          'Давай разберёмся! Что сложно — содержание (аргументы, структура) или грамотность?',
          'Могу помочь с любым аспектом сочинения. Какой критерий или тема интересует?',
          'Разберём это! Какой критерий ФИПИ или тема тебя интересует — расскажу с примерами.',
        ]
        fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)]
      }
      set(s => ({
        messages: [...s.messages, { role: 'assistant', content: fallback }],
        loading: false,
      }))
    }
  },
}))

const CASINO_FACTS = [
  'Пока AI думает —.spin the wheel! 🎡',
  'Ожидание? Сходи в казино! 🎰',
  'Минута ожидания = 10 раундов слотов! 🎲',
  'Удача не ждёт — забери свой куш! 💰',
]

// Mini casino hint for chat thinking state
function CasinoChatHint({ loading }) {
  const navigate = useNavigate()
  const { balance } = useCasinoStore()
  const [show, setShow] = useState(false)
  const [factIdx, setFactIdx] = useState(0)

  useEffect(() => {
    if (!loading) { setShow(false); return }
    // Show hint after 3 seconds of thinking
    const timer = setTimeout(() => setShow(true), 3000)
    return () => clearTimeout(timer)
  }, [loading])

  useEffect(() => {
    if (!show) return
    const i = setInterval(() => setFactIdx(f => (f + 1) % CASINO_FACTS.length), 5000)
    return () => clearInterval(i)
  }, [show])

  if (!show) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 5, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="ml-9 overflow-hidden"
    >
      <div className="relative overflow-hidden rounded-xl border border-amber-500/10 bg-gradient-to-r from-amber-950/15 via-amber-900/5 to-amber-950/15">
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/3 to-transparent pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-2 px-3 py-2">
          <motion.div
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-xs flex-shrink-0"
          >
            🎰
          </motion.div>
          <AnimatePresence mode="wait">
            <motion.p
              key={factIdx}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              className="text-[11px] text-amber-200/40 flex-1"
            >
              {CASINO_FACTS[factIdx]}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-1 text-[10px] text-amber-400/50 flex-shrink-0">
            <Gem className="w-3 h-3" />
            {balance}E
          </div>
          <motion.button
            onClick={() => navigate('/casino')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0 px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/20 hover:bg-amber-500/25 transition-all"
          >
            Играть →
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

const THINKING_STEPS = [
  { icon: Brain, label: 'Анализирую вопрос...', color: 'text-primary' },
  { icon: BookOpen, label: 'Ищу подходящий пример...', color: 'text-blue-400' },
  { icon: Lightbulb, label: 'Формулирую подсказку...', color: 'text-amber-400' },
  { icon: GraduationCap, label: 'Проверяю по критериям...', color: 'text-emerald-400' },
  { icon: MessageCircle, label: 'Почти готово...', color: 'text-purple-400' },
]

export function AIChatModal({ open, onClose, essayContext }) {
  const messages = useChatStore(s => s.messages)
  const loading = useChatStore(s => s.loading)
  const [input, setInput] = useState('')
  const [thinkingStep, setThinkingStep] = useState(0)
  const [minimized, setMinimized] = useState(false)
  const [showScrollBtn, setShowScrollBtn] = useState(false)

  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const thinkingTimerRef = useRef(null)

  // Focus input when opened
  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 200)
    }
  }, [open, minimized])

  // Scroll to bottom on new content
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading, thinkingStep, scrollToBottom])

  // Detect if user scrolled up
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 80)
  }, [])

  // Animate thinking steps
  useEffect(() => {
    if (loading) {
      setThinkingStep(0)
      let step = 0
      thinkingTimerRef.current = setInterval(() => {
        step += 1
        if (step >= THINKING_STEPS.length) step = THINKING_STEPS.length - 1
        setThinkingStep(step)
      }, 1200)
    } else {
      if (thinkingTimerRef.current) clearInterval(thinkingTimerRef.current)
      setThinkingStep(0)
    }
    return () => {
      if (thinkingTimerRef.current) clearInterval(thinkingTimerRef.current)
    }
  }, [loading])

  const send = async () => {
    const q = input.trim()
    if (!q || loading) return

    setInput('')

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }

    // Use global store — fetch continues in background
    useChatStore.getState().send(q)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const handleMinimize = () => {
    setMinimized(true)
  }

  const handleExpand = () => {
    setMinimized(false)
  }

  const handleClose = () => {
    setMinimized(false)
    onClose()
  }

  const currentThinking = THINKING_STEPS[thinkingStep]

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop — only on desktop when not minimized */}
          <AnimatePresence>
            {!minimized && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm hidden sm:block"
                onClick={handleClose}
              />
            )}
          </AnimatePresence>

          {/* ====== MINIMIZED BAR ====== */}
          <AnimatePresence>
            {minimized && (
              <motion.button
                initial={{ opacity: 0, y: 60, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 60, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                onClick={handleExpand}
                className={cn(
                  "fixed z-[80] flex items-center gap-3 rounded-2xl border border-border-default",
                  "bg-bg-floating/95 backdrop-blur-xl shadow-2xl shadow-black/20",
                  "px-4 py-3 transition-all hover:shadow-primary/20 hover:border-primary/30",
                  // Desktop: bottom-right
                  "sm:bottom-6 sm:right-6 sm:max-w-sm",
                  // Mobile: bottom-center
                  "bottom-4 left-4 right-4 max-w-none",
                )}
              >
                <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-primary shadow-primary">
                  <Bot className="w-5 h-5 text-white" />
                  <motion.div
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-bg-floating"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-xs font-semibold text-text-primary truncate">AI Репетитор</p>
                  <p className="text-[11px] text-text-tertiary truncate">
                    {loading ? 'Пишет ответ...' : messages.length > 1 ? `${messages.length - 1} сообщений` : 'Нажми, чтобы открыть'}
                  </p>
                </div>
                {loading && <Loader2 className="w-4 h-4 animate-spin text-primary flex-shrink-0" />}
                <Maximize2 className="w-4 h-4 text-text-tertiary flex-shrink-0" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* ====== FULL CHAT PANEL ====== */}
          <AnimatePresence>
            {!minimized && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className={cn(
                  // Base
                  "fixed z-[70] flex flex-col border border-border-default bg-bg-floating shadow-2xl overflow-hidden",
                  // Mobile: bottom sheet — full width, max 75% of screen height
                  "bottom-0 left-0 right-0 rounded-t-3xl max-h-[75vh]",
                  // Desktop: floating panel anchored to bottom-right
                  "sm:bottom-6 sm:right-6 sm:left-auto sm:w-[420px] sm:rounded-3xl sm:max-h-[calc(100vh-6rem)]",
                )}
              >
                {/* ---- Header ---- */}
                <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-floating">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-primary shadow-primary">
                      <Bot className="w-4.5 h-4.5 text-white" />
                      <motion.div
                        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-bg-floating"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-text-primary leading-tight">AI Репетитор</h3>
                      <p className="text-[11px] text-text-tertiary leading-tight">
                        {loading ? 'Отвечаю...' : 'Онлайн • Все предметы'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleMinimize}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-all hover:bg-bg-elevated hover:text-text-primary active:scale-90"
                      title="Свернуть"
                    >
                      <Minimize2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleClose}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-all hover:bg-bg-elevated hover:text-text-primary active:scale-90"
                      title="Закрыть"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* ---- Messages ---- */}
                <div
                  ref={scrollRef}
                  onScroll={handleScroll}
                  className="flex-1 overflow-y-auto overscroll-contain px-4 py-3 space-y-3 min-h-0"
                >
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={cn('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                    >
                      <div className={cn(
                        'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5',
                        msg.role === 'assistant'
                          ? 'bg-gradient-primary text-white shadow-sm'
                          : 'bg-bg-elevated border border-border-default text-text-secondary',
                      )}>
                        {msg.role === 'assistant'
                          ? <Sparkles className="w-3.5 h-3.5" />
                          : <User className="w-3.5 h-3.5" />
                        }
                      </div>
                      <div className={cn(
                        'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words',
                        msg.role === 'assistant'
                          ? 'bg-bg-elevated text-text-primary border border-border-default'
                          : 'bg-gradient-primary text-white',
                      )}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}

                  {/* Thinking indicator */}
                  {loading && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2.5"
                    >
                      <div className="flex gap-2.5">
                        <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-gradient-primary text-white flex items-center justify-center shadow-sm mt-0.5">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div className="bg-bg-elevated border border-border-default rounded-2xl px-3.5 py-2.5 max-w-[82%]">
                          <div className="flex items-center gap-2">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                            >
                              <currentThinking.icon className={cn('w-4 h-4', currentThinking.color)} />
                            </motion.div>
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={thinkingStep}
                                initial={{ opacity: 0, x: 6 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -6 }}
                                transition={{ duration: 0.25 }}
                                className="text-[13px] text-text-secondary"
                              >
                                {currentThinking.label}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                          <div className="flex gap-0.5 mt-2">
                            {THINKING_STEPS.map((_, idx) => (
                              <motion.div
                                key={idx}
                                className="h-0.5 rounded-full"
                                animate={{
                                  width: idx <= thinkingStep ? 20 : 6,
                                  backgroundColor: idx <= thinkingStep
                                    ? 'rgba(59,130,246,0.5)'
                                    : 'rgba(59,130,246,0.08)',
                                }}
                                transition={{ duration: 0.3 }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Casino hint while AI thinks */}
                      <CasinoChatHint loading={loading} />
                    </motion.div>
                  )}

                  {/* Scroll-to-bottom button */}
                  <AnimatePresence>
                    {showScrollBtn && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        onClick={scrollToBottom}
                        className="sticky bottom-2 left-1/2 -translate-x-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-bg-floating border border-border-default shadow-lg text-text-tertiary hover:text-text-primary transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* ---- Input ---- */}
                <div className="flex-shrink-0 border-t border-border-default px-4 py-3">
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Спроси что-нибудь..."
                      rows={1}
                      disabled={loading}
                      className={cn(
                        "flex-1 resize-none rounded-xl border border-border-default bg-bg-base px-3.5 py-2.5",
                        "text-[13px] text-text-primary placeholder:text-text-tertiary",
                        "transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10",
                        "disabled:opacity-50",
                      )}
                      style={{ maxHeight: 80, minHeight: 40 }}
                      onInput={(e) => {
                        e.target.style.height = 'auto'
                        e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px'
                      }}
                    />
                    <motion.button
                      onClick={send}
                      disabled={!input.trim() || loading}
                      whileTap={{ scale: 0.9 }}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-xl transition-all flex-shrink-0',
                        input.trim() && !loading
                          ? 'bg-gradient-primary text-white shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30'
                          : 'bg-bg-elevated border border-border-default text-text-tertiary cursor-not-allowed',
                      )}
                    >
                      {loading
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Send className="w-4 h-4" />
                      }
                    </motion.button>
                  </div>
                  <p className="mt-1.5 text-center text-[10px] text-text-tertiary">
                    Enter — отправить &nbsp;•&nbsp; Shift+Enter — перенос
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  )
}
