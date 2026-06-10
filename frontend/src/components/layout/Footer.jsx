import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Mail, MapPin, Shield, Sparkles } from 'lucide-react'

const productLinks = [
  { to: '/checker', label: 'Проверка сочинения' },
  { to: '/dashboard', label: 'Прогресс и аналитика' },
  { to: '/trainer', label: 'Тренажёр' },
  { to: '/exam', label: 'Режим экзамена' },
]

const libraryLinks = [
  { label: 'Критерии ФИПИ 2026', href: '#' },
  { label: 'Банк аргументов', href: '#' },
  { label: 'Темы для практики', href: '#' },
  { label: 'FAQ', href: '#' },
]

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border-default bg-bg-base/95">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr_1fr]">
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-gradient-accent text-text-inverse shadow-[0_18px_40px_rgba(124,58,237,0.22)]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-text-tertiary">Premium exam AI</p>
                <p className="mt-1 text-base font-semibold tracking-tight text-text-primary">
                  АНТИ<span className="text-accent">СЛИВ</span>
                </p>
              </div>
            </Link>

            <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
              Платформа для серьёзной подготовки к ЕГЭ: строгая проверка по критериям,
              качественный разбор ошибок, аналитика роста и учебный режим без визуального шума.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Проверка по критериям
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary">
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                Учебный режим
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-text-tertiary">Продукт</h4>
            <ul className="space-y-3">
              {productLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-text-secondary transition-colors hover:text-text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-text-tertiary">Ресурсы и контакты</h4>
            <ul className="space-y-3">
              {libraryLinks.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="text-sm text-text-secondary transition-colors hover:text-text-primary">
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <a href="mailto:support@anti-sliv.ru" className="inline-flex items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary">
                  <Mail className="h-4 w-4 text-accent" />
                  support@anti-sliv.ru
                </a>
              </li>
              <li>
                <div className="inline-flex items-center gap-2 text-sm text-text-secondary">
                  <MapPin className="h-4 w-4 text-accent" />
                  Москва, Россия
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border-default pt-6 text-xs text-text-tertiary sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Anti-Sliv. Все права защищены.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition-colors hover:text-text-primary">Политика конфиденциальности</a>
            <a href="#" className="transition-colors hover:text-text-primary">Условия использования</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
