import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border-default bg-bg-elevated">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-accent flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-text-primary">
                АНТИ<span className="text-accent">СЛИВ</span>
              </span>
            </Link>
            <p className="text-sm text-text-tertiary leading-relaxed mb-4">
              AI-платформа для проверки сочинений ЕГЭ. Точный разбор по критериям ФИПИ, персональные рекомендации, отслеживание прогресса.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://t.me/" className="text-text-tertiary hover:text-accent transition-colors" aria-label="Telegram">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4 20-7z"/><path d="m22 2-11 11"/></svg>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Навигация</h4>
            <ul className="space-y-2.5">
              <li><Link to="/" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Главная</Link></li>
              <li><Link to="/checker" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Проверка сочинения</Link></li>
              <li><Link to="/dashboard" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Личный кабинет</Link></li>
              <li><Link to="/trainer" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Тренажёр</Link></li>
              <li><Link to="/exam" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Режим экзамена</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Ресурсы</h4>
            <ul className="space-y-2.5">
              <li><a href="#" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Критерии ФИПИ 2026</a></li>
              <li><a href="#" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Банк аргументов</a></li>
              <li><a href="#" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">Генератор тем</a></li>
              <li><a href="#" className="text-sm text-text-tertiary hover:text-text-primary transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">Контакты</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-text-tertiary">
                <Mail className="w-4 h-4" />
                support@anti-sliv.ru
              </li>
              <li className="flex items-center gap-2 text-sm text-text-tertiary">
                <Phone className="w-4 h-4" />
                +7 (800) 555-35-35
              </li>
              <li className="flex items-center gap-2 text-sm text-text-tertiary">
                <MapPin className="w-4 h-4" />
                Москва, Россия
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-border-default mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-tertiary">
            &copy; 2026 Anti-Sliv. Все права защищены.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-text-tertiary hover:text-text-primary transition-colors">Политика конфиденциальности</a>
            <a href="#" className="text-xs text-text-tertiary hover:text-text-primary transition-colors">Условия использования</a>
          </div>
        </div>
      </div>
    </footer>
  )
}