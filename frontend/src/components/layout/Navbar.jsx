import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  ChevronRight,
  Clock,
  FileText,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  Shield,
  Sun,
  UserPlus,
  X,
  Gem,
  Target,
  Heart,
  User,
} from 'lucide-react'

import { useUIStore } from '../../stores/uiStore'

const NAV_ITEMS = [
  { to: '/', label: 'Главная', icon: Shield },
  { to: '/checker', label: 'Проверка', icon: FileText },
  { to: '/casino', label: 'Казино', icon: Gem },
  { to: '/dashboard', label: 'Прогресс', icon: LayoutDashboard },
  { to: '/trainer', label: 'Банк заданий', icon: BookOpen },
  { to: '/exam', label: 'Экзамен', icon: Clock },
  { to: '/support', label: 'Поддержка', icon: Heart },
]

export function Navbar() {
  const location = useLocation()
  const theme = useUIStore((state) => state.theme)
  const setTheme = useUIStore((state) => state.setTheme)
  const isAuthenticated = useUIStore((state) => state.isAuthenticated)
  const user = useUIStore((state) => state.user)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const shellClass = scrolled
    ? 'border-border-default bg-bg-base/80 backdrop-blur-2xl shadow-lg'
    : 'border-transparent bg-transparent'

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8">
      <motion.div
        layout
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-2.5 transition-all duration-300 sm:px-5 ${shellClass}`}
      >
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-primary text-white shadow-primary">
            <Shield className="h-5 w-5" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold tracking-tight text-text-primary">
              АНТИ<span className="text-primary">СЛИВ</span>
            </p>
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary">AI exam checker</p>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1 rounded-2xl border border-border-default bg-bg-elevated/80 p-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-pill"
                    className="absolute inset-0 rounded-xl bg-bg-active border border-border-default"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-default bg-bg-elevated text-text-secondary transition-all hover:border-border-strong hover:text-text-primary"
            aria-label="Переключить тему"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-bg-elevated px-3 py-2 text-sm font-medium text-text-primary hover:border-border-strong transition-all"
              >
                <User className="w-4 h-4" />
                {user?.name || 'Профиль'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary"
                >
                  <LogIn className="w-4 h-4" />
                  Войти
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-4 py-2 text-sm font-semibold text-white shadow-primary hover:brightness-110 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  Начать
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-default bg-bg-elevated text-text-secondary md:hidden"
            aria-label="Открыть меню"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-3 max-w-7xl rounded-2xl border border-border-default bg-bg-floating/95 p-3 shadow-xl backdrop-blur-xl md:hidden"
          >
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.to
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive ? 'bg-bg-active text-text-primary' : 'text-text-secondary hover:bg-bg-active/50 hover:text-text-primary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-tertiary" />
                  </Link>
                )
              })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border-default pt-3">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong px-4 py-3 text-sm font-medium text-text-primary"
              >
                <LogIn className="w-4 h-4" />
                Войти
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-4 py-3 text-sm font-semibold text-white"
              >
                <UserPlus className="w-4 h-4" />
                Начать
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
