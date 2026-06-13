import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  CheckCircle2, AlertTriangle, BookOpen,
  ArrowRight, Target, Lightbulb, FileText,
} from 'lucide-react'
import { Card, Badge, Button } from '../components/ui'
import { cn } from '../lib/utils.js'

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

/* Russian EGE Essay criteria (Задание 27) — accurate 2026 data */
const CRITERIA = [
  {
    id: 'K1',
    name: 'Формулировка проблемы',
    maxScore: 1,
    description: 'Экзаменуемый сформулировал проблему исходного текста',
    good: 'Чёткая формулировка проблемы в 1-2 предложениях с указанием автора',
    bad: 'Подмена проблемы темой, слишком общая формулировка, отсутствие проблемы',
    tip: 'Используй конструкцию «Автор поднимает проблему…» или «В тексте рассматривается проблема…»',
    emoji: '🎯',
  },
  {
    id: 'K2',
    name: 'Комментарий к проблеме',
    maxScore: 5,
    description: 'Экзаменуемый прокомментировал проблему с опорой на исходный текст',
    good: 'Два примера-иллюстрации из текста + пояснения + смысловая связь между ними',
    bad: 'Примеры не из текста, нет пояснений, нет смысловой связи, комментарий не по проблеме',
    tip: 'Структура: пример 1 → пояснение → пример 2 → пояснение → связь между ними',
    emoji: '💬',
  },
  {
    id: 'K3',
    name: 'Позиция автора',
    maxScore: 1,
    description: 'Экзаменуемый сформулировал позицию автора по данной проблеме',
    good: 'Точная формулировка позиции автора с опорой на текст',
    bad: 'Позиция не сформулирована или искажена, подмена позицией героя',
    tip: 'Найди оценочные суждения автора, обрати внимание на финал текста',
    emoji: '🧭',
  },
  {
    id: 'K4',
    name: 'Отношение к позиции автора',
    maxScore: 3,
    description: 'Экзаменуемый выразил своё отношение к позиции автора и обосновал его',
    good: 'Чётко выражено согласие/несогласие + 1 аргумент из литературы, истории, науки',
    bad: 'Нет обоснования, аргумент из быта или «я так считаю», нет связи с позицией',
    tip: 'Аргумент из литературы = название + автор + конкретный эпизод + связь с тезисом',
    emoji: '💡',
  },
  {
    id: 'K5',
    name: 'Смысловая цельность, речевая связность, последовательность',
    maxScore: 3,
    description: 'Работа характеризуется смысловой цельностью, речевой связностью, последовательностью',
    good: 'Логичная структура, абзацное членение, средства связи между предложениями',
    bad: 'Нарушение абзацного членения, неоправданные повторы, нарушение логики',
    tip: 'Пиши по плану: проблема → комментарий → позиция → своё мнение → вывод',
    emoji: '🏗️',
  },
  {
    id: 'K6',
    name: 'Точность и выразительность речи',
    maxScore: 3,
    description: 'Работа характеризуется точностью выражения мысли, разнообразием грамматического строя речи',
    good: 'Богатый словарь, точные формулировки, отсутствие речевых ошибок',
    bad: 'Однообразие синтаксических конструкций, речевые ошибки, штампы',
    tip: 'Избегай клише: «на мой взгляд», «я считаю», «хочется сказать»',
    emoji: '✍️',
  },
  {
    id: 'K7',
    name: 'Орфография',
    maxScore: 3,
    description: 'Орфографических ошибок нет, или допущено не более 2',
    good: '0-2 орфографические ошибки — максимум баллов',
    bad: 'Более 5 ошибок — 0 баллов по этому критерию',
    tip: 'Проверь НЕ с разными частями речи, Н/НН, чередующиеся гласные',
    emoji: '🔤',
  },
  {
    id: 'K8',
    name: 'Пунктуация',
    maxScore: 3,
    description: 'Пунктуационных ошибок нет, или допущено не более 2',
    good: '0-2 пунктуационные ошибки — максимум баллов',
    bad: 'Более 5 ошибок — 0 баллов по этому критерию',
    tip: 'Обрати внимание на запятые в СПП, при причастных/деепричастных оборотах',
    emoji: '❗',
  },
  {
    id: 'K9',
    name: 'Грамматика',
    maxScore: 3,
    description: 'Грамматических ошибок нет, или допущено не более 2',
    good: '0-2 грамматические ошибки — максимум баллов',
    bad: 'Более 5 ошибок — 0 баллов по этому критерию',
    tip: 'Следи за согласованием, управлением, деепричастными оборотами',
    emoji: '📝',
  },
  {
    id: 'K10',
    name: 'Речевые нормы',
    maxScore: 3,
    description: 'Речевых ошибок нет, или допущено не более 2',
    good: '0-2 речевые ошибки — максимум баллов',
    bad: 'Более 5 ошибок — 0 баллов по этому критерию',
    tip: 'Проверь на плеоназмы, тавтологию, нарушение лексической сочетаемости',
    emoji: '📖',
  },
]

function CriterionCard({ criterion, index }) {
  const [expanded, setExpanded] = React.useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        className={cn(
          'p-5 cursor-pointer transition-all duration-300',
          'hover:shadow-lg hover:border-primary/25',
          expanded && 'border-primary/20 shadow-md',
        )}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4">
          {/* Icon — same style for ALL criteria */}
          <div className="w-11 h-11 rounded-xl bg-primary-subtle flex items-center justify-center flex-shrink-0">
            <span className="text-lg">{criterion.emoji}</span>
          </div>

          <div className="flex-1 min-w-0">
            {/* Header row */}
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black text-primary">{criterion.id}</span>
                <h3 className="text-sm font-bold text-text-primary">{criterion.name}</h3>
              </div>
              <Badge variant="default">
                {criterion.maxScore} балл{criterion.maxScore > 1 ? criterion.maxScore < 5 ? 'а' : 'ов' : ''}
              </Badge>
            </div>

            {/* Description */}
            <p className="text-xs text-text-secondary leading-relaxed">{criterion.description}</p>

            {/* Expand/collapse hint */}
            <button className="mt-2 text-[10px] text-text-tertiary hover:text-primary transition-colors inline-flex items-center gap-1">
              {expanded ? 'Свернуть ↑' : 'Подробнее ↓'}
            </button>

            {/* Expanded details */}
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="mt-4 space-y-3">
                  {/* Good */}
                  <div className="rounded-xl bg-success/5 border border-success/15 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-score-perfect font-bold mb-1 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3" /> Как получить максимум
                    </p>
                    <p className="text-xs text-text-secondary">{criterion.good}</p>
                  </div>
                  {/* Bad */}
                  <div className="rounded-xl bg-error/5 border border-error/15 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-error font-bold mb-1 flex items-center gap-1.5">
                      <AlertTriangle className="w-3 h-3" /> Частые ошибки
                    </p>
                    <p className="text-xs text-text-secondary">{criterion.bad}</p>
                  </div>
                  {/* Tip */}
                  <div className="rounded-xl bg-primary/5 border border-primary/15 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-primary font-bold mb-1 flex items-center gap-1.5">
                      <Lightbulb className="w-3 h-3" /> Совет
                    </p>
                    <p className="text-xs text-text-secondary">{criterion.tip}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export function CriteriaPage() {
  const totalMax = CRITERIA.reduce((s, c) => s + c.maxScore, 0)

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div variants={fadeIn} className="mb-10 text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary"
            >
              <Target className="w-7 h-7 text-white" />
            </motion.div>
          </div>
          <h1 className="text-3xl font-black text-text-primary mb-3">
            Критерии ФИПИ 2026
          </h1>
          <p className="text-text-secondary max-w-xl mx-auto leading-relaxed">
            10 критериев оценивания сочинения ЕГЭ (задание 27)
            <br />
            Максимум <span className="text-primary font-bold">{totalMax} баллов</span>
          </p>
        </motion.div>

        {/* Criteria list */}
        <div className="space-y-3">
          {CRITERIA.map((c, i) => (
            <CriterionCard key={c.id} criterion={c} index={i} />
          ))}
        </div>

        {/* CTA */}
        <motion.div variants={fadeIn} className="mt-10 text-center">
          <Card gradient className="p-8">
            <FileText className="w-10 h-10 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">
              Готов попробовать?
            </h3>
            <p className="text-sm text-text-secondary mb-6">
              Проверь своё сочинение по этим критериям прямо сейчас — AI разберёт каждую ошибку
            </p>
            <Link to="/checker">
              <Button size="lg" className="shadow-primary">
                Проверить сочинение
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
