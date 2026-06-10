import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, ArrowRight, Loader2 } from 'lucide-react'
import { Card, Button, Input } from '../components/ui'
import { useUIStore } from '../stores/uiStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Ошибка входа')
      }

      const data = await res.json()
      login(data.access_token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div className="min-h-screen bg-bg-base flex items-center justify-center px-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-accent flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-text-primary">
              АНТИ<span className="text-accent">СЛИВ</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Вход в аккаунт</h2>
          <p className="text-sm text-text-tertiary">Войди, чтобы отслеживать прогресс</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" required />
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary mb-1.5 block">Пароль</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <Button type="submit" size="lg" className="w-full" loading={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            Войти
          </Button>

          <p className="text-sm text-center text-text-tertiary">
            Нет аккаунта? <Link to="/register" className="text-accent hover:underline">Зарегистрируйся</Link>
          </p>
        </form>
      </Card>
    </motion.div>
  )
}