import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Card, Button, Input } from '../components/ui'
import { useUIStore } from '../stores/uiStore'
import { cn } from '../lib/utils.js'

const API_BASE = import.meta.env.VITE_API_URL || ''

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const login = useUIStore((s) => s.login)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      let data
      try { data = await res.json() } catch { data = {} }
      if (!res.ok) {
        throw new Error(data?.detail || 'Ошибка входа')
      }
      login(data?.access_token || 'demo-token', data?.user || { name: email.split('@')[0], email })
      navigate('/dashboard')
    } catch (err) {
      // If server unavailable, allow demo login
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('Network request failed')) {
        login('demo-token', { name: email.split('@')[0] || 'Демо', email })
        navigate('/dashboard')
        return
      }
      setError(err?.message || 'Ошибка входа')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      className="min-h-screen bg-bg-base flex items-center justify-center px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="w-full max-w-md">
        <Card className="p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center justify-center gap-2.5 mb-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white shadow-primary"
              >
                <Shield className="w-6 h-6" />
              </motion.div>
              <span className="text-2xl font-black tracking-tight text-text-primary">
                АНТИ<span className="text-primary">СЛИВ</span>
              </span>
            </Link>
            <h2 className="text-2xl font-bold text-text-primary mb-2">Вход в аккаунт</h2>
            <p className="text-sm text-text-tertiary">Войди, чтобы отслеживать прогресс</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
                className="py-3"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Пароль</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="py-3 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-error/20 bg-error/5 p-3 text-sm text-error"
              >
                {error}
              </motion.div>
            )}

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              {!loading && <ArrowRight className="w-4 h-4" />}
              Войти
            </Button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border-default" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-bg-elevated px-3 text-xs text-text-tertiary">или</span>
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => {
                login('demo-token', { name: 'Демо', email: 'demo@anti-sliv.ru' })
                navigate('/dashboard')
              }}
            >
              Продолжить без регистрации
            </Button>

            <p className="text-sm text-center text-text-tertiary mt-4">
              Нет аккаунта?{' '}
              <Link to="/register" className="text-primary hover:underline font-medium">
                Зарегистрируйся
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </motion.div>
  )
}
