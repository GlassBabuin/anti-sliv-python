import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const API_BASE = import.meta.env.VITE_API_URL || ''

/**
 * Safe result normalizer for exam results
 */
function normalizeExamResult(data) {
  if (!data || typeof data !== 'object') return null
  return {
    total_score: typeof data.total_score === 'number' ? data.total_score : 0,
    max_score: typeof data.max_score === 'number' ? data.max_score : 22,
    criteria: Array.isArray(data.criteria) ? data.criteria.map(c => ({
      id: c?.id || 'K?',
      name: c?.name || c?.id || 'Критерий',
      max_score: typeof c?.max_score === 'number' ? c.max_score : 0,
      score: typeof c?.score === 'number' ? c.score : 0,
      comment: c?.comment || '',
      quote: c?.quote || null,
      suggestion: c?.suggestion || null,
    })) : [],
    strengths: Array.isArray(data.strengths) ? data.strengths : [],
    weaknesses: Array.isArray(data.weaknesses) ? data.weaknesses : [],
    recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
    motivational_message: data.motivational_message || '',
  }
}

export const useExamStore = create(
  persist(
    (set, get) => ({
      examStarted: false,
      exam: null,
      text: '',
      startedAt: null,
      duration: 0,
      pausedRemaining: null,
      loading: false,
      result: null,
      subject: 'russian',
      difficulty: 'medium',
      topic: '',
      showWarning: false,
      // Persisted draft
      draftText: '',
      draftTopic: '',
      draftSubject: '',
      draftDifficulty: '',
      draftDuration: 0,

      setText: (text) => set({ text }),
      setSubject: (subject) => set({ subject }),
      setDifficulty: (difficulty) => set({ difficulty }),
      setShowWarning: (showWarning) => set({ showWarning }),

      getTimeRemaining: () => {
        try {
          const { startedAt, duration, pausedRemaining } = get()
          if (pausedRemaining !== null && pausedRemaining !== undefined) return Math.max(0, pausedRemaining)
          if (!startedAt || !duration) return 0
          const elapsed = Math.floor((Date.now() - startedAt) / 1000)
          return Math.max(0, duration - elapsed)
        } catch {
          return 0
        }
      },

      // Start exam — accepts subject, difficulty, duration, topic from UI
      startExam: async (subject, difficulty, durationMinutes, topic) => {
        set({ loading: true })
        try {
          const res = await fetch(`${API_BASE}/api/v1/exam/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subject: subject || get().subject,
              duration_minutes: durationMinutes || 210,
            }),
          })
          if (res.ok) {
            const data = await res.json()
            set({
              exam: data || {},
              examStarted: true,
              duration: (durationMinutes || data?.duration_minutes || 210) * 60,
              startedAt: Date.now(),
              loading: false,
              text: get().draftText || '',
              result: null,
              pausedRemaining: null,
              subject: subject || get().subject,
              difficulty: difficulty || get().difficulty,
              topic: topic || data?.topic || '',
            })
            return
          }
        } catch {}

        // Fallback — start locally
        set({
          exam: { exam_id: 'local_' + Date.now(), topic: topic || '', duration_minutes: durationMinutes || 210 },
          examStarted: true,
          duration: (durationMinutes || 210) * 60,
          startedAt: Date.now(),
          loading: false,
          text: get().draftText || '',
          result: null,
          pausedRemaining: null,
          subject: subject || get().subject,
          difficulty: difficulty || get().difficulty,
          topic: topic || '',
        })
      },

      pause: () => {
        const remaining = get().getTimeRemaining()
        set({ pausedRemaining: remaining })
      },

      resume: () => {
        const { pausedRemaining, duration } = get()
        if (pausedRemaining !== null && pausedRemaining !== undefined) {
          const newStartedAt = Date.now() - (duration - pausedRemaining) * 1000
          set({ startedAt: newStartedAt, pausedRemaining: null })
        }
      },

      // Submit exam — tries API, falls back to local estimation
      submitExam: async () => {
        const { exam, text, subject, topic } = get()
        if (!exam || !text?.trim()) return
        set({ loading: true })

        try {
          const res = await fetch(`${API_BASE}/api/v1/exam/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ exam_id: exam?.exam_id || 'local', text: text.trim(), subject: subject || 'russian' }),
          })
          if (res.ok) {
            const data = await res.json()
            const normalizedResult = normalizeExamResult(data?.result)
            const { duration, startedAt } = get()
            set({
              result: {
                ...data,
                result: normalizedResult || data?.result,
                time_taken_seconds: data?.time_taken_seconds || (duration - Math.floor((Date.now() - (startedAt || Date.now())) / 1000)),
              },
              examStarted: false,
              loading: false,
              draftText: '',
            })
            return
          }
        } catch {}

        // Fallback — estimate scores locally based on word count and structure
        const wordCount = text.trim().split(/\s+/).length
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length
        const hasProblem = /проблем[аы]|поднимает|ставит|затрагивает/i.test(text)
        const hasComment = /пример|иллюстр|поясн|связь/i.test(text)
        const hasAuthorPos = /позиция|автор|считает|убеждён/i.test(text)
        const hasOwnPos = /согласен|не согласен|на мой взгляд|я считаю/i.test(text)
        const hasConclusion = /таким образом|в итоге|в заключение|подводя итог/i.test(text)

        // Simple local scoring
        const localResult = {
          total_score: 0,
          max_score: 22,
          criteria: [
            { id: 'K1', name: 'Формулировка проблемы', max_score: 1, score: hasProblem ? 1 : 0,
              comment: hasProblem ? 'Проблема сформулирована' : 'Не найдена формулировка проблемы',
              suggestion: hasProblem ? null : 'Используйте конструкцию «Автор поднимает проблему…»' },
            { id: 'K2', name: 'Комментарий к проблеме', max_score: 5, score: hasComment ? Math.min(5, Math.round(wordCount / 60)) : 0,
              comment: hasComment ? 'Есть элементы комментария' : 'Не найден комментарий с примерами-иллюстрациями',
              suggestion: 'Приведите 2 примера из текста и поясните их' },
            { id: 'K3', name: 'Позиция автора', max_score: 1, score: hasAuthorPos ? 1 : 0,
              comment: hasAuthorPos ? 'Позиция автора указана' : 'Не сформулирована позиция автора',
              suggestion: hasAuthorPos ? null : 'Найдите оценочные суждения автора' },
            { id: 'K4', name: 'Отношение к позиции автора', max_score: 3, score: hasOwnPos ? Math.min(3, paragraphs >= 5 ? 3 : 2) : 0,
              comment: hasOwnPos ? 'Собственная позиция выражена' : 'Не выражено отношение к позиции автора',
              suggestion: 'Обоснуйте свою позицию аргументом из литературы' },
            { id: 'K5', name: 'Смысловая цельность', max_score: 3, score: paragraphs >= 5 ? 3 : paragraphs >= 4 ? 2 : Math.max(0, paragraphs - 1),
              comment: `Обнаружено ${paragraphs} абзацев`,
              suggestion: paragraphs < 5 ? 'Соблюдайте структуру: минимум 5 абзацев' : null },
            { id: 'K6', name: 'Точность и выразительность речи', max_score: 3, score: wordCount >= 150 ? 2 : 1,
              comment: wordCount >= 200 ? 'Объём достаточный для оценки речи' : 'Недостаточный объём для полной оценки',
              suggestion: 'Используйте разнообразные синтаксические конструкции' },
            { id: 'K7', name: 'Орфография', max_score: 3, score: 2,
              comment: 'Оценка приблизительная (локальный режим)',
              suggestion: 'Проверьте НЕ с разными частями речи, Н/НН' },
            { id: 'K8', name: 'Пунктуация', max_score: 3, score: 2,
              comment: 'Оценка приблизительная (локальный режим)',
              suggestion: 'Обратите внимание на запятые в СПП' },
            { id: 'K9', name: 'Грамматика', max_score: 3, score: 2,
              comment: 'Оценка приблизительная (локальный режим)',
              suggestion: 'Следите за согласованием и управлением' },
            { id: 'K10', name: 'Речевые нормы', max_score: 3, score: 2,
              comment: 'Оценка приблизительная (локальный режим)',
              suggestion: 'Избегайте тавтологии и плеоназмов' },
          ],
          strengths: [
            ...(wordCount >= 150 ? ['Достаточный объём сочинения'] : []),
            ...(hasProblem ? ['Сформулирована проблема текста'] : []),
            ...(hasOwnPos ? ['Выражено собственное мнение'] : []),
            ...(paragraphs >= 5 ? ['Соблюдена структура сочинения'] : []),
          ],
          weaknesses: [
            ...(!hasProblem ? ['Не сформулирована проблема'] : []),
            ...(!hasComment ? ['Нет комментария с примерами-иллюстрациями'] : []),
            ...(!hasAuthorPos ? ['Не указана позиция автора'] : []),
            ...(!hasOwnPos ? ['Не выражено собственное отношение'] : []),
            ...(wordCount < 150 ? ['Недостаточный объём (минимум 150 слов)'] : []),
          ],
          recommendations: [
            'Для точной оценки по критериям K7-K10 нужна AI-проверка через сервер',
            ...(hasConclusion ? [] : ['Добавьте заключение с выводом']),
            ...(paragraphs < 5 ? ['Разделите текст на абзацы по структуре сочинения'] : []),
          ],
          motivational_message: wordCount >= 150 && paragraphs >= 5
            ? 'Отличная работа! Сочинение имеет правильную структуру. 🎉'
            : 'Ты завершил экзамен — это уже победа! Продолжай практиковаться! 💪',
        }

        // Calculate total
        localResult.total_score = localResult.criteria.reduce((s, c) => s + (c.score || 0), 0)

        const { duration, startedAt } = get()
        const timeTaken = Math.max(0, duration - Math.floor((Date.now() - (startedAt || Date.now())) / 1000))

        set({
          result: {
            exam_id: exam?.exam_id || 'local',
            time_taken_seconds: duration - timeTaken,
            result: localResult,
          },
          examStarted: false,
          loading: false,
          draftText: '',
        })
      },

      reset: () => set({
        examStarted: false, exam: null, text: '', startedAt: null,
        duration: 0, pausedRemaining: null, loading: false, result: null,
        showWarning: false,
      }),

      // Save draft (auto-save text for recovery)
      saveDraft: () => {
        const { text, topic, subject, difficulty, duration } = get()
        set({ draftText: text, draftTopic: topic, draftSubject: subject, draftDifficulty: difficulty, draftDuration: duration })
      },
    }),
    {
      name: 'exam-draft',
      partialize: (state) => ({
        draftText: state.draftText,
        draftTopic: state.draftTopic,
        draftSubject: state.draftSubject,
        draftDifficulty: state.draftDifficulty,
        draftDuration: state.draftDuration,
      }),
    }
  )
)
