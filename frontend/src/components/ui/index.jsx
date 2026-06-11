import React from 'react'
import { cn } from '../../lib/utils.js'

/* ===== Button ===== */
export const Button = React.forwardRef(({
  variant = 'primary',
  size = 'md',
  className,
  children,
  disabled,
  loading,
  icon: Icon,
  ...props
}, ref) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base disabled:pointer-events-none disabled:opacity-50 select-none active:translate-y-[1px]'

  const variants = {
    primary: 'bg-gradient-primary text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:shadow-md active:translate-y-[2px] btn-primary-glow',
    secondary: 'bg-bg-elevated border border-border-strong text-text-primary hover:bg-bg-active hover:border-primary/30 hover:-translate-y-0.5 shadow-sm',
    ghost: 'bg-transparent text-text-secondary hover:bg-bg-active hover:text-text-primary',
    danger: 'bg-error-subtle text-error border border-error/20 hover:bg-error/20 shadow-sm hover:-translate-y-0.5',
    success: 'bg-success-subtle text-success border border-success/20 hover:bg-success/20 shadow-sm hover:-translate-y-0.5',
    warm: 'bg-gradient-warm text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 btn-primary-glow',
  }

  const sizes = {
    sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-xl',
    md: 'px-5 py-2.5 text-sm gap-2 rounded-xl',
    lg: 'px-7 py-3.5 text-base gap-2.5 rounded-2xl',
    icon: 'w-10 h-10 p-0 rounded-xl',
  }

  return (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : Icon ? <Icon className="w-4 h-4" /> : null}
      {children}
    </button>
  )
})

/* ===== Card ===== */
export const Card = ({ className, children, hover = false, accent = false, glass = false, gradient = false, ...props }) => (
  <div className={cn(
    'rounded-2xl transition-all duration-200',
    accent && 'bg-bg-elevated border border-primary/20 border-l-[3px] border-l-primary',
    glass && 'bg-white/[0.03] backdrop-blur-xl border border-white/[0.06]',
    gradient && 'bg-gradient-card border border-primary/10',
    hover && 'bg-bg-elevated border border-border-default hover:border-primary/30 hover:-translate-y-1 hover:shadow-lg cursor-pointer',
    !accent && !glass && !gradient && !hover && 'bg-bg-elevated border border-border-default',
    className
  )} {...props}>
    {children}
  </div>
)

/* ===== Input ===== */
export const Input = React.forwardRef(({ className, error, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full bg-bg-base border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-tertiary transition-all duration-200 focus-visible:outline-none',
      error ? 'border-error focus-visible:border-error focus-visible:ring-2 focus-visible:ring-error/10' : 'border-border-default focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/10',
      className
    )}
    {...props}
  />
))

/* ===== Textarea ===== */
export const Textarea = React.forwardRef(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full bg-bg-base border rounded-xl px-4 py-3 text-base text-text-primary placeholder:text-text-tertiary transition-all duration-200 focus-visible:outline-none resize-y min-h-[160px] leading-relaxed',
      error ? 'border-error focus-visible:border-error focus-visible:ring-2 focus-visible:ring-error/10' : 'border-border-default focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/10',
      className
    )}
    {...props}
  />
))

/* ===== Badge ===== */
export const Badge = ({ variant = 'default', className, children, dot }) => {
  const variants = {
    default: 'bg-primary/10 text-primary border border-primary/15',
    success: 'bg-success-subtle text-success border border-success/20',
    warning: 'bg-warning-subtle text-warning border border-warning/20',
    error: 'bg-error-subtle text-error border border-error/20',
    info: 'bg-info/10 text-info border border-info/20',
    accent: 'bg-accent-subtle text-accent border border-accent/15',
    warm: 'bg-warm-subtle text-warm border border-warm/20',
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold font-mono uppercase tracking-wider', variants[variant] || variants.default, className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full bg-current')} />}
      {children}
    </span>
  )
}

/* ===== ProgressBar ===== */
export const ProgressBar = ({ value, max = 100, variant = 'primary', className, height = 8 }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  const colors = {
    primary: 'bg-gradient-primary',
    success: 'bg-gradient-success',
    warning: 'bg-warning',
    error: 'bg-error',
    accent: 'bg-accent',
  }
  return (
    <div className={cn('w-full bg-bg-active rounded-full overflow-hidden', className)} style={{ height }}>
      <div
        className={cn('h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]', colors[variant])}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

/* ===== Skeleton ===== */
export const Skeleton = ({ className }) => (
  <div className={cn('bg-gradient-to-r from-bg-elevated via-bg-active to-bg-elevated bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-xl', className)} />
)

/* ===== StatCard ===== */
export const StatCard = ({ label, value, trend, icon: Icon, className }) => (
  <Card gradient className={cn('p-5', className)}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold font-mono mt-2 tracking-tight text-text-primary">{value}</p>
      </div>
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-primary-subtle flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
    </div>
    {trend !== undefined && trend !== null && (
      <p className={cn('text-xs font-semibold mt-3', trend > 0 ? 'text-success' : trend < 0 ? 'text-error' : 'text-text-tertiary')}>
        {trend > 0 ? '+' : ''}{trend}
      </p>
    )}
  </Card>
)

/* ===== Modal ===== */
export const Modal = ({ open, onClose, title, children, className }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative bg-bg-floating border border-border-strong rounded-3xl p-8 max-w-md w-full shadow-xl', className)}>
        {title && <h3 className="text-lg font-semibold text-text-primary mb-4">{title}</h3>}
        {children}
      </div>
    </div>
  )
}

/* ===== Toast ===== */
export const ToastContainer = () => null
