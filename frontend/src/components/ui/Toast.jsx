import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'

const ICONS = { success: CheckCircle2, warning: AlertTriangle, error: AlertTriangle, info: Info }
const BORDER_COLORS = { success: 'border-success', warning: 'border-warning', error: 'border-error', info: 'border-info' }

function Toast({ toast, onClose }) {
  const Icon = ICONS[toast.type] || Info

  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), 5000)
    return () => clearTimeout(timer)
  }, [toast.id, onClose])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className={`bg-bg-floating border ${BORDER_COLORS[toast.type] || 'border-border-strong'} border-l-[3px] border-l-${toast.type === 'error' ? 'error' : toast.type === 'success' ? 'success' : toast.type === 'warning' ? 'warning' : 'info'} rounded-lg p-4 shadow-xl flex items-start gap-3 max-w-sm`}
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary font-medium">{toast.title}</p>
        {toast.message && <p className="text-xs text-text-tertiary mt-0.5">{toast.message}</p>}
      </div>
      <button onClick={() => onClose(toast.id)} className="text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts)
  const removeToast = useUIStore((s) => s.removeToast)

  return (
    <div className="fixed top-4 right-4 z-[2000] flex flex-col gap-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  )
}