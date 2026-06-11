import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Sparkles } from 'lucide-react'
import { AIChatModal } from './AIChatModal'
import { useUIStore } from '../../stores/uiStore'

/**
 * Global floating AI chat button — visible on all pages.
 * Click opens a chat panel anchored to bottom-right.
 * Other components can open chat via useUIStore().openChat().
 */
export function FloatingChatButton() {
  const [open, setOpen] = useState(false)
  const setOpenChatFn = useUIStore((s) => s.setOpenChatFn)

  useEffect(() => {
    setOpenChatFn(() => () => setOpen(true))
  }, [setOpenChatFn])

  return (
    <>
      <AIChatModal open={open} onClose={() => setOpen(false)} />

      {/* FAB — bottom-right, hidden while chat is open */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 group"
            aria-label="Открыть AI чат"
          >
            {/* Pulse */}
            <motion.div
              className="absolute inset-0 rounded-2xl bg-primary/15"
              animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Button body */}
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary shadow-xl shadow-primary/25 transition-all group-hover:shadow-2xl group-hover:shadow-primary/35 group-hover:scale-105 group-active:scale-95">
              <MessageCircle className="w-6 h-6 text-white" />
              <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-warm text-[9px] font-bold text-white shadow-md">
                AI
              </div>
            </div>

            {/* Tooltip */}
            <div className="absolute bottom-full right-0 mb-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              <div className="rounded-xl bg-bg-floating border border-border-default px-3 py-2 shadow-xl text-xs font-medium text-text-primary flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-warm" />
                AI-репетитор
              </div>
              <div className="mx-auto h-2 w-2 -mt-1 rotate-45 border-r border-b border-border-default bg-bg-floating translate-x-[calc(100%-4px)]" style={{ marginLeft: 'calc(100% - 20px)' }} />
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
