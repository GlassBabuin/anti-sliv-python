import React from 'react'
import { cn } from '../../lib/utils.js'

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
  const base = 'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base disabled:pointer-events-none disabled:opacity-50 select-none'

  const variants = {
    primary: 'bg-gradient-accent text-text-inverse hover:shadow-[0_0_20px_var(--accent-glow)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
    secondary: 'bg-transparent border border-border-strong text-text-primary hover:bg-bg-active hover:border-border-strong',
    ghost: 'bg-transparent text-text-secondary hover:bg-bg-active hover:text-text-primary',
    danger: 'bg-error/10 text-error border border-error/20 hover:bg-error/20',
    success: 'bg-success/10 text-success border border-success/20 hover:bg-success/20',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5 rounded-xl',
    icon: 'w-9 h-9 p-0',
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

export const Card = ({ className, children, hover = false, accent = false, glass = false, ...props }) => (
  <div className={cn(
    'rounded-xl transition-all duration-200',
    accent && 'bg-bg-elevated border border-accent/20 border-l-[3px] border-l-accent',
    glass && 'backdrop-blur-xl border bg-[var(--surface-glass)] border-[var(--surface-glass-border)]',
    hover && 'bg-bg-elevated border border-border-default hover:border-border-strong hover:-translate-y-0.5 hover:shadow-lg',
    !accent && !glass && !hover && 'bg-bg-elevated border border-border-default',
    className
  )} {...props}>
    {children}
  </div>
)

export const Input = React.forwardRef(({ className, error, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full bg-bg-base border rounded-lg px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary transition-all duration-150 focus-visible:outline-none',
      error ? 'border-error focus-visible:border-error focus-visible:ring-2 focus-visible:ring-error/10' : 'border-border-default focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/10',
      className
    )}
    {...props}
  />
))

export const Textarea = React.forwardRef(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full bg-bg-base border rounded-lg px-3.5 py-2.5 text-base text-text-primary placeholder:text-text-tertiary transition-all duration-150 focus-visible:outline-none resize-y min-h-[160px] leading-relaxed',
      error ? 'border-error focus-visible:border-error focus-visible:ring-2 focus-visible:ring-error/10' : 'border-border-default focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/10',
      className
    )}
    {...props}
  />
))

export const Badge = ({ variant = 'default', className, children, dot }) => {
  const variants = {
    default: 'bg-accent/10 text-accent border border-accent/15',
    accent: 'bg-accent/10 text-accent border border-accent/15',
    success: 'bg-success/10 text-success border border-success/20',
    warning: 'bg-warning/10 text-warning border border-warning/20',
    error: 'bg-error/10 text-error border border-error/20',
    info: 'bg-info/10 text-info border border-info/20',
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-mono uppercase tracking-wider', variants[variant], className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', variants[variant].split(' ')[1])} />}
      {children}
    </span>
  )
}

export const ProgressBar = ({ value, max = 100, variant = 'accent', className, height = 6 }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  const colors = { accent: 'bg-accent', success: 'bg-score-perfect', warning: 'bg-score-warning', error: 'bg-score-bad' }
  return (
    <div className={cn('w-full bg-bg-active rounded-full overflow-hidden', className)} style={{ height }}>
      <div className={cn('h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]', colors[variant])} style={{ width: `${pct}%` }} />
    </div>
  )
}

export const Skeleton = ({ className }) => (
  <div className={cn('bg-gradient-to-r from-bg-elevated via-bg-active to-bg-elevated bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded-md', className)} />
)

export const StatCard = ({ label, value, trend, icon: Icon, className }) => (
  <Card hover className={cn('p-5', className)}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider">{label}</p>
        <p className="text-3xl font-bold font-mono mt-2 tracking-tight text-text-primary">{value}</p>
      </div>
      {Icon && <Icon className="w-5 h-5 text-text-tertiary" />}
    </div>
    {trend !== undefined && (
      <p className={cn('text-xs font-medium mt-2', trend > 0 ? 'text-score-perfect' : trend < 0 ? 'text-score-bad' : 'text-text-tertiary')}>
        {trend > 0 ? '+' : ''}{trend}
      </p>
    )}
  </Card>
)

export const Modal = ({ open, onClose, title, children, className }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative bg-bg-floating border border-border-strong rounded-2xl p-8 max-w-md w-full shadow-xl', className)}>
        {title && <h3 className="text-lg font-semibold text-text-primary mb-4">{title}</h3>}
        {children}
      </div>
    </div>
  )
}