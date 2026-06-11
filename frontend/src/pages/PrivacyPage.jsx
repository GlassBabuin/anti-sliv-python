import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Shield, Lock, Eye, Server, UserCheck, AlertTriangle, ArrowLeft } from 'lucide-react'
import { Card, Button } from '../components/ui'

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const sections = [
  {
    icon: Eye,
    title: '1. Какие данные мы собираем',
    items: [
      'Email и имя — при регистрации (опционально)',
      'Текст сочинения — для AI-проверки (не хранится дольше 24 часов в кеше)',
      'Данные прогресса — количество проверок, баллы, серия дней',
      'Технические данные — браузер, ОС (автоматически для улучшения работы)',
    ],
  },
  {
    icon: Server,
    title: '2. Как данные обрабатываются',
    items: [
      'Сочинения отправляются на сервер Google Gemini для AI-анализа',
      'Результаты проверки кешируются на 24 часа, затем удаляются',
      'Мы не передаём ваши тексты третьим лицам',
      'Все данные хранятся на серверах в России / ЕС',
    ],
  },
  {
    icon: Lock,
    title: '3. Как данные защищены',
    items: [
      'Пароли хранятся в зашифрованном виде (bcrypt)',
      'API-ключи хранятся в переменных окружения сервера',
      'Доступ к базе данных ограничен',
      'Все соединения шифруются (HTTPS)',
    ],
  },
  {
    icon: UserCheck,
    title: '4. Ваши права',
    items: [
      'Вы можете запросить удаление всех своих данных',
      'Вы можете отказаться от использования сервиса в любой момент',
      'Вы можете экспортировать свои данные проверки',
    ],
  },
  {
    icon: AlertTriangle,
    title: '5. Ограничения',
    items: [
      'AI-проверка является приблизительной и не заменяет эксперта',
      'Сервис может быть временно недоступен из-за нагрузки на AI',
      'Мы не несём ответственности за точность AI-оценок',
    ],
  },
]

export function PrivacyPage() {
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
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-text-primary">Политика конфиденциальности</h1>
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
                <ul className="space-y-2">
                  {section.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-text-secondary leading-relaxed">
                      <span className="text-primary mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div variants={fadeIn} className="mt-8 text-center">
          <p className="text-xs text-text-tertiary">
            По вопросам обращения с данными пишите: <a href="mailto:support@anti-sliv.ru" className="text-primary hover:underline">support@anti-sliv.ru</a>
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
