import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FileText, AlertTriangle, Scale, ArrowLeft, BookOpen, Ban, Shield } from 'lucide-react'
import { Card } from '../components/ui'

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const sections = [
  {
    icon: BookOpen,
    title: '1. Описание сервиса',
    text: 'АНТИСЛИВ — образовательный сервис для подготовки к ЕГЭ по русскому языку. Сервис использует искусственный интеллект (Google Gemini) для анализа сочинений по критериям ФИПИ. Проверка является приблизительной и не заменяет официальную экспертизу.',
  },
  {
    icon: Scale,
    title: '2. Условия использования',
    items: [
      'Сервис предоставляется «как есть» (as is) без гарантий точности результатов',
      'Пользователь несёт ответственность за содержание загружаемых текстов',
      'Запрещена массовая автоматизированная загрузка данных (скрейпинг)',
      'Администрация оставляет за собой право ограничить количество проверок',
    ],
  },
  {
    icon: Ban,
    title: '3. Ограничения',
    items: [
      'AI-оценка может отличаться от оценки эксперта ФИПИ',
      'Сервис может быть временно недоступен из-за ограничений AI-провайдера',
      'Результат зависит от качества и длины загруженного текста',
      'Сервис не заменяет учителя, репетитора или официального эксперта',
    ],
  },
  {
    icon: Shield,
    title: '4. Казино E-баллов',
    items: [
      '«Е-баллы» — виртуальная валюта без реальной стоимости',
      'Казино является развлекательным элементом и не связано с реальными деньгами',
      'Математическое ожидание выигрыша приблизительно равно нулю',
      'Казино создано исключительно для развлечения в учебных целях',
    ],
  },
  {
    icon: AlertTriangle,
    title: '5. Ответственность',
    text: 'Администрация сервиса не несёт ответственности за: точность AI-оценок; временные перебои в работе; последствия использования результатов проверки для подготовки к реальному экзамену. Сервис предназначен для дополнительной практики, а не как единственный инструмент подготовки.',
  },
]

export function TermsPage() {
  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
    >
      <div className="max-w-3xl mx-auto">
        <motion.div variants={fadeIn} className="mb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-text-tertiary hover:text-primary transition-colors mb-6 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            На главную
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-text-primary">Условия использования</h1>
              <p className="text-sm text-text-tertiary mt-1">Последнее обновление: 12 июня 2026</p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          {sections.map((section, i) => (
            <motion.div key={i} variants={fadeIn}>
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-primary-subtle flex items-center justify-center">
                    <section.icon className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="text-base font-bold text-text-primary">{section.title}</h2>
                </div>
                {section.text && (
                  <p className="text-sm text-text-secondary leading-relaxed">{section.text}</p>
                )}
                {section.items && (
                  <ul className="space-y-2">
                    {section.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2.5 text-sm text-text-secondary leading-relaxed">
                        <span className="text-primary mt-0.5">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
