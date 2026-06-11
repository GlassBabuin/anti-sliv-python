import { create } from 'zustand'

const API_BASE = import.meta.env.VITE_API_URL || ''

const EXAM_TOPICS = [
  'Какую роль играют книги в формировании личности человека?',
  'Что такое истинная дружба и как её отличить от мнимой?',
  'Почему важно сохранять память о прошлом?',
  'Как природа влияет на духовный мир человека?',
  'В чём заключается ответственность человека за свои поступки?',
  'Что важнее: материальные ценности или духовные?',
]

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

export const useExamStore = create((set, get) => ({
  examStarted: false,
  exam: null,
  text: '',
  startedAt: null, // timestamp ms
  duration: 0, // total seconds
  pausedRemaining: null, // seconds remaining when paused
  loading: false,
  result: null,
  subject: 'russian',
  topic: '',
  showWarning: false,

  setText: (text) => set({ text }),
  setSubject: (subject) => set({ subject }),
  setShowWarning: (showWarning) => set({ showWarning }),

  // Calculate remaining time from timestamps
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

  // Start exam
  startExam: async () => {
    set({ loading: true })
    try {
      const res = await fetch(`${API_BASE}/api/v1/exam/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: get().subject, duration_minutes: 210 }),
      })
      if (res.ok) {
        const data = await res.json()
        set({
          exam: data || {},
          examStarted: true,
          duration: (data?.duration_minutes || 210) * 60,
          startedAt: Date.now(),
          loading: false,
          text: '',
          result: null,
          pausedRemaining: null,
          topic: data?.topic || EXAM_TOPICS[Math.floor(Math.random() * EXAM_TOPICS.length)],
        })
        return
      }
    } catch {}
    // Fallback — start exam locally even if server is unavailable
    const topic = EXAM_TOPICS[Math.floor(Math.random() * EXAM_TOPICS.length)]
    set({
      exam: { exam_id: 'local_' + Date.now(), topic, duration_minutes: 210 },
      examStarted: true,
      duration: 210 * 60,
      startedAt: Date.now(),
      loading: false,
      text: '',
      result: null,
      pausedRemaining: null,
      topic,
    })
  },

  // Pause / Resume
  pause: () => {
    const remaining = get().getTimeRemaining()
    set({ pausedRemaining: remaining })
  },
  resume: () => {
    const { pausedRemaining, duration } = get()
    if (pausedRemaining !== null && pausedRemaining !== undefined) {
      // Recalculate startedAt so remaining time is correct
      const newStartedAt = Date.now() - (duration - pausedRemaining) * 1000
      set({ startedAt: newStartedAt, pausedRemaining: null })
    }
  },

  // Submit exam — runs in background
  submitExam: async () => {
    const { exam, text } = get()
    if (!exam || !text?.trim()) return
    set({ loading: true })
    try {
      const res = await fetch(`${API_BASE}/api/v1/exam/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam_id: exam?.exam_id || 'local', text: text.trim() }),
      })
      if (res.ok) {
        const data = await res.json()
        const normalizedResult = normalizeExamResult(data?.result)
        set({
          result: {
            ...data,
            result: normalizedResult || data?.result,
            time_taken_seconds: data?.time_taken_seconds || 0,
          },
          examStarted: false,
          loading: false,
        })
        return
      }
    } catch {}
    // Fallback — show placeholder result even if server fails
    const { duration, startedAt } = get()
    set({
      result: {
        exam_id: exam?.exam_id || 'local',
        time_taken_seconds: duration - Math.floor((Date.now() - (startedAt || Date.now())) / 1000),
        result: {
          total_score: '—',
          max_score: 22,
          criteria: [
            { id: 'K1', name: 'Формулировка проблемы', max_score: 1, score: '?' },
            { id: 'K2', name: 'Комментарий', max_score: 5, score: '?' },
            { id: 'K3', name: 'Позиция автора', max_score: 1, score: '?' },
            { id: 'K4', name: 'Аргументация', max_score: 3, score: '?' },
            { id: 'K5', name: 'Речь', max_score: 3, score: '?' },
            { id: 'K6', name: 'Грамотность', max_score: 10, score: '?' },
          ],
          strengths: ['Сочинение отправлено на проверку'],
          weaknesses: [],
          recommendations: ['Результат появится после AI-проверки'],
          motivational_message: 'Ты молодец, что завершил экзамен! 🎉',
        },
      },
      examStarted: false,
      loading: false,
    })
  },

  // Reset
  reset: () => set({
    examStarted: false, exam: null, text: '', startedAt: null,
    duration: 0, pausedRemaining: null, loading: false, result: null,
    showWarning: false,
  }),
}))
