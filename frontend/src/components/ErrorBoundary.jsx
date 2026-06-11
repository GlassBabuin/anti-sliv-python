import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/**
 * Global Error Boundary — prevents white screen of death.
 * Catches any JS error in child components and shows a recovery UI.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  handleGoHome = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      // If a custom fallback is provided, use it
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry)
      }

      return (
        <div className="min-h-screen bg-bg-base flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="max-w-md w-full text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-error/10 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-error" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-3">
              Что-то пошло не так
            </h2>
            <p className="text-text-secondary mb-2 leading-relaxed">
              Произошла непредвиденная ошибка. Не волнуйтесь — ваши данные сохранены.
            </p>
            {this.state.error && (
              <p className="text-xs text-text-tertiary bg-bg-elevated rounded-lg p-3 mb-6 font-mono break-all">
                {this.state.error.message || String(this.state.error)}
              </p>
            )}
            <div className="flex gap-3 justify-center">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={this.handleRetry}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-primary text-white font-bold shadow-primary transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Попробовать снова
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={this.handleGoHome}
                className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border-default bg-bg-elevated text-text-secondary font-bold hover:text-text-primary transition-all"
              >
                <Home className="w-4 h-4" />
                На главную
              </motion.button>
            </div>
          </motion.div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * Lightweight inline error boundary for page sections.
 * Shows a compact error message instead of the full-page fallback.
 */
export class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('[SectionErrorBoundary]', this.props.name || 'section', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="rounded-2xl border border-error/20 bg-error/5 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-error/60 mx-auto mb-2" />
          <p className="text-sm text-error/80">
            Ошибка загрузки{this.props.name ? `: ${this.props.name}` : ''}. 
            <button 
              onClick={() => this.setState({ hasError: false })} 
              className="ml-1 underline hover:no-underline"
            >
              Повторить
            </button>
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
