import React from 'react'
import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border-default bg-bg-elevated">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
            <p className="text-sm text-text-tertiary leading-relaxed">
              AI-платформа для проверки сочинений ЕГЭ. Точный разбор по критериям ФИПИ, персональные рекомендации, отслеживание прогресса.
            </p>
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