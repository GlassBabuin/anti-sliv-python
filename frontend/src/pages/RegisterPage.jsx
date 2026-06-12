import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, UserPlus, Eye, EyeOff, Loader2, GraduationCap, BookOpen } from 'lucide-react'
import { Card, Button, Input } from '../components/ui'
import { cn } from '../lib/utils.js'
import { useUIStore } from '../stores/uiStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('student')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const login = useUIStore((s) => s.login)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) { setError('Пароли не совпадают'); return }
    if (password.length < 6) { setError('Пароль должен быть минимум 6 символов'); return }
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      })
      let data
      try { data = await res.json() } catch { data = {} }
      if (!res.ok) {
        throw new Error(data?.detail || 'Ошибка регистрации')
      }
      login(data?.access_token || 'demo-token', data?.user || { name, email })
      navigate('/dashboard')
    } catch (err) {
      // If server unavailable, allow demo registration
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('Network request failed')) {
        login('demo-token', { name: name || email.split('@')[0], email })
        navigate('/dashboard')
        return
      }
      setError(err?.message || 'Ошибка регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      className="min-h-screen bg-bg-base flex items-center justify-center px-4 py-12"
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
            <h2 className="text-2xl font-bold text-text-primary mb-2">Регистрация</h2>
            <p className="text-sm text-text-tertiary">Создай аккаунт и начни подготовку</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Имя</label>
              <Input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Иван Иванов" required className="py-3" />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" required className="py-3" />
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
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Подтверди пароль</label>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required className="py-3" />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary mb-1.5 block">Роль</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['student', 'Ученик', GraduationCap],
                  ['tutor', 'Репетитор', BookOpen],
                ].map(([r, label, Icon]) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={cn(
                      'flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all',
                      role === r
                        ? 'border-primary bg-primary-subtle text-primary shadow-sm shadow-primary/10'
                        : 'border-border-default text-text-secondary hover:border-border-strong',
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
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
              {!loading && <UserPlus className="w-4 h-4" />}
              Зарегистрироваться
            </Button>

            <p className="text-sm text-center text-text-tertiary">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Войти
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </motion.div>
  )
}
