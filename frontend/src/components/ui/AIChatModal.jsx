import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

export function AIChatModal({ open, onClose, essayContext }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Привет! 👋 Я твой AI-репетитор. Задай вопрос о сочинении — я помогу разобраться, но не дам прямой ответ (так ты научишься лучше!).',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    // Scroll to bottom on new messages
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const send = async () => {
    const q = input.trim()
    if (!q || loading) return

    const userMsg = { role: 'user', content: q }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/api/v1/chat/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          context_essay_id: essayContext?.id || null,
        }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer || data.detail || 'Не удалось получить ответ.' }])
    } catch {
      const fallbacks = [
        'Хороший вопрос! Давай подумаем вместе. Какую часть сочинения ты считаешь самой слабой? Попробуй сформулировать, что именно вызывает сомнение.',
        'Попробуй подойти к этому с другой стороны. Представь, что ты — экзаменатор. Что бы ты отметил как главный недостаток?',
        'Интересная мысль! А теперь попробуй переформулировать это более точно. Часто сам процесс переформулировки помогает найти ответ.',
        'Давай разберём по шагам: 1) Какова главная мысль? 2) Как она связана с позицией автора? 3) Какой пример это подтверждает?',
      ]
      const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)]
      setMessages(prev => [...prev, { role: 'assistant', content: fallback }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal — fixed size, scrollable messages */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-4 z-[70] flex flex-col rounded-3xl border border-border-default bg-bg-floating shadow-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[520px] sm:max-h-[85vh] sm:-translate-x-1/2 sm:-translate-y-1/2"
          >
            {/* Header — fixed */}
            <div className="flex-shrink-0 flex items-center justify-between border-b border-border-default px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-primary shadow-primary">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary">AI Репетитор</h3>
                  <p className="text-[11px] text-text-tertiary">Метод Сократа — помогаю найти ответ сам</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-default bg-bg-elevated text-text-tertiary transition-all hover:border-border-strong hover:text-text-primary hover:scale-105 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages — scrollable, flex-1 takes remaining space */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.03 }}
                  className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                >
                  <div className={cn(
                    'flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center',
                    msg.role === 'assistant'
                      ? 'bg-gradient-primary text-white shadow-primary'
                      : 'bg-bg-elevated border border-border-default text-text-secondary',
                  )}>
                    {msg.role === 'assistant' ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                    msg.role === 'assistant'
                      ? 'bg-bg-elevated text-text-primary border border-border-default'
                      : 'bg-gradient-primary text-white',
                  )}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-primary text-white flex items-center justify-center shadow-primary">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="bg-bg-elevated border border-border-default rounded-2xl px-4 py-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-text-secondary">Думает...</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input — fixed at bottom */}
            <div className="flex-shrink-0 border-t border-border-default px-6 py-4">
              <div className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Задай вопрос о сочинении..."
                    rows={1}
                    className="w-full resize-none rounded-2xl border border-border-default bg-bg-base px-4 py-3 pr-12 text-sm text-text-primary placeholder:text-text-tertiary transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/10"
                    style={{ maxHeight: 120, minHeight: 44 }}
                    onInput={(e) => {
                      e.target.style.height = 'auto'
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
                    }}
                  />
                </div>
                <motion.button
                  onClick={send}
                  disabled={!input.trim() || loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-2xl transition-all shadow-lg flex-shrink-0',
                    input.trim() && !loading
                      ? 'bg-gradient-primary text-white shadow-primary hover:shadow-xl'
                      : 'bg-bg-elevated border border-border-default text-text-tertiary cursor-not-allowed',
                  )}
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
              <p className="mt-2 text-center text-[10px] text-text-tertiary">
                Enter — отправить • Shift+Enter — новая строка
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
