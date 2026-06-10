import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield, FileText, LayoutDashboard, BookOpen, Clock,
  Moon, Sun, Menu, X, LogIn, UserPlus, ChevronRight,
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
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Backdrop */}
      <div className={`absolute inset-0 transition-all duration-300 ${scrolled ? 'bg-bg-base/80 backdrop-blur-xl border-b border-border-default' : 'bg-transparent'}`} />

      <nav className="relative max-w-7xl mx-auto flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-9 h-9 rounded-xl bg-gradient-accent flex items-center justify-center shadow-lg shadow-accent/20"
          >
            <Shield className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-lg font-bold tracking-tight text-text-primary hidden sm:block">
            АНТИ<span className="text-accent">СЛИВ</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'text-text-primary bg-bg-active' : 'text-text-tertiary hover:text-text-primary hover:bg-bg-active/50'}`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-accent rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 rounded-lg border border-border-default bg-bg-elevated/50 backdrop-blur-sm flex items-center justify-center text-text-tertiary hover:text-text-primary hover:border-border-strong transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>

          <div className="hidden sm:flex items-center gap-2">
            <Link to="/login" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
              <LogIn className="w-4 h-4" />
              Войти
            </Link>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link to="/register" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gradient-accent text-white shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all">
                <UserPlus className="w-4 h-4" />
                Регистрация
              </Link>
            </motion.div>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden w-9 h-9 rounded-lg border border-border-default bg-bg-elevated/50 flex items-center justify-center text-text-tertiary"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-bg-elevated/95 backdrop-blur-xl border-b border-border-default overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.to
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all ${isActive ? 'text-text-primary bg-bg-active' : 'text-text-secondary hover:text-text-primary hover:bg-bg-active/50'}`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-tertiary" />
                  </Link>
                )
              })}
              <div className="flex gap-2 pt-3 border-t border-border-default">
                <Link to="/login" className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-border-strong text-text-primary">
                  <LogIn className="w-4 h-4" />
                  Войти
                </Link>
                <Link to="/register" className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-accent text-white">
                  <UserPlus className="w-4 h-4" />
                  Регистрация
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
