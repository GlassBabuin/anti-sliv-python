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
  Sparkles,
  Sun,
  UserPlus,
  X,
} from 'lucide-react'

import { useUIStore } from '../../stores/uiStore'

const NAV_ITEMS = [
  { to: '/', label: 'Главная', icon: Shield },
  { to: '/checker', label: 'Проверка', icon: FileText },
  { to: '/dashboard', label: 'Прогресс', icon: LayoutDashboard },
  { to: '/trainer', label: 'Тренажёр', icon: BookOpen },
  { to: '/exam', label: 'Экзамен', icon: Clock },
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
    ? 'border-border-default/80 bg-bg-base/78 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.24)]'
    : 'border-transparent bg-transparent'

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <motion.div
        layout
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-3 transition-all duration-300 sm:px-5 ${shellClass}`}
      >
        <div className="flex items-center gap-3">
          <Link to="/" className="group flex items-center gap-3">
            <motion.div
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-accent text-text-inverse shadow-[0_16px_40px_rgba(124,58,237,0.22)]"
            >
              <Shield className="h-5 w-5" />
              <div className="absolute inset-x-0 top-0 h-px bg-white/40" />
            </motion.div>
            <div className="hidden min-w-0 sm:block">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Premium exam AI</span>
                <span className="rounded-full border border-accent/20 bg-accent/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-accent">
                  2026
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold tracking-tight text-text-primary">
                АНТИ<span className="text-accent">СЛИВ</span>
              </p>
            </div>
          </Link>
        </div>

        <div className="hidden items-center gap-1 rounded-2xl border border-border-default/80 bg-bg-elevated/85 p-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  `relative inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ` +
                  (isActive
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary')
                }
              >
                {isActive ? (
                  <motion.span
                    layoutId="navbar-active-pill"
                    className="absolute inset-0 rounded-xl border border-white/10 bg-bg-active shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <item.icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-bg-elevated/90 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
            aria-label="Переключить тему"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </motion.button>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-bg-elevated/90 px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:border-border-strong"
              >
                <Sparkles className="h-4 w-4 text-accent" />
                <span className="max-w-[140px] truncate">{user?.name || 'Профиль'}</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
                >
                  <LogIn className="h-4 w-4" />
                  Войти
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-gradient-accent px-4 py-2 text-sm font-semibold text-text-inverse shadow-[0_18px_36px_rgba(124,58,237,0.22)] transition-transform hover:-translate-y-0.5"
                >
                  <UserPlus className="h-4 w-4" />
                  Начать
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-default bg-bg-elevated/90 text-text-secondary md:hidden"
            aria-label="Открыть меню"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mx-auto mt-3 max-w-7xl rounded-2xl border border-border-default bg-bg-floating/96 p-3 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:hidden"
          >
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.to
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={
                      `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ` +
                      (isActive
                        ? 'bg-bg-active text-text-primary'
                        : 'text-text-secondary hover:bg-bg-active/70 hover:text-text-primary')
                    }
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </div>
                    <ChevronRight className="h-4 w-4 text-text-tertiary" />
                  </Link>
                )
              })}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border-default pt-3">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong px-4 py-3 text-sm font-medium text-text-primary"
              >
                <LogIn className="h-4 w-4" />
                Войти
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-accent px-4 py-3 text-sm font-semibold text-text-inverse"
              >
                <UserPlus className="h-4 w-4" />
                Начать
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
