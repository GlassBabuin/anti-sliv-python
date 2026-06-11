import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Mail, MapPin, Shield, Sparkles, Heart } from 'lucide-react'

const productLinks = [
  { to: '/checker', label: 'Проверка сочинения' },
  { to: '/dashboard', label: 'Прогресс и аналитика' },
  { to: '/trainer', label: 'Банк заданий' },
  { to: '/exam', label: 'Режим экзамена' },
  { to: '/casino', label: 'Казино E-баллов' },
  { to: '/profile', label: 'Профиль' },
  { to: '/support', label: 'Поддержать проект' },
]

const resourceLinks = [
  { to: '/criteria', label: 'Критерии ФИПИ 2026' },
  { to: '/trainer', label: 'Банк заданий' },
  { to: '/privacy', label: 'Политика конфиденциальности' },
  { to: '/terms', label: 'Условия использования' },
]

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border-default bg-bg-elevated/40">
      {/* Gold accent line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr_1fr]">
          {/* Brand column */}
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-primary text-white shadow-primary group-hover:shadow-lg group-hover:shadow-primary/20 transition-shadow">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary">AI exam checker</p>
                <p className="mt-0.5 text-base font-bold tracking-tight text-text-primary">
                  АНТИ<span className="text-primary">СЛИВ</span>
                </p>
              </div>
            </Link>

            <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
              Образовательная платформа для подготовки к ЕГЭ: AI-проверка по критериям ФИПИ,
              разбор ошибок, аналитика роста и режим экзамена. Создана учениками для учеников.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                AI Gemini
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                Критерии ФИПИ
              </span>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-text-tertiary">Продукт</h4>
            <ul className="space-y-3">
              {productLinks.map(item => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-text-secondary transition-colors hover:text-text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources + contacts */}
          <div>
            <h4 className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-text-tertiary">Ресурсы и контакты</h4>
            <ul className="space-y-3">
              {resourceLinks.map(item => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-text-secondary transition-colors hover:text-text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <a href="mailto:support@anti-sliv.ru" className="inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary">
                  <Mail className="w-4 h-4 text-primary" />
                  support@anti-sliv.ru
                </a>
              </li>
              <li>
                <div className="inline-flex items-center gap-2 text-sm text-text-secondary">
                  <MapPin className="w-4 h-4 text-primary" />
                  Самара, Россия
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-border-default pt-6 text-xs text-text-tertiary sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5">
            © 2026 Anti-Sliv. Сделано с <Heart className="w-3 h-3 text-red-400 inline" /> в Самаре
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="transition-colors hover:text-text-primary">Политика конфиденциальности</Link>
            <Link to="/terms" className="transition-colors hover:text-text-primary">Условия использования</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
