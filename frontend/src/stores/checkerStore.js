import { create } from 'zustand'
import { useProgressStore } from './progressStore'

const API_BASE = import.meta.env.VITE_API_URL || ''

/**
 * Safe result normalizer — ensures all fields exist with sensible defaults.
 * Prevents crashes from missing/null fields in API responses.
 */
function normalizeResult(data) {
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
    error_details: Array.isArray(data.error_details) ? data.error_details.map(e => ({
      type: e?.type || 'logic',
      text: e?.text || '',
      explanation: e?.explanation || '',
      correction: e?.correction || '',
    })) : [],
    motivational_message: data.motivational_message || '',
  }
}

export const useCheckerStore = create((set, get) => ({
  // Input state
  text: '',
  subject: 'russian',
  essayType: 'ege_27',
  topic: '',
  photoMode: false,

  // Async state
  loading: false,
  result: null,
  error: null,

  // UI state
  showResult: false,
  showReveal: false,

  // OCR state — fully managed by store
  ocrStatus: 'idle', // idle | loading | done | error
  ocrResult: null,
  ocrError: null,
  ocrPagesCount: 0,

  // Setters
  setText: (text) => set({ text }),
  setSubject: (subject) => set({ subject }),
  setEssayType: (essayType) => set({ essayType }),
  setTopic: (topic) => set({ topic }),
  setPhotoMode: (photoMode) => set({ photoMode }),
  setShowResult: (showResult) => set({ showResult }),
  setShowReveal: (showReveal) => set({ showReveal }),
  setError: (error) => set({ error }),

  // Essay check — runs in background, updates store when done
  check: async () => {
    const { text, subject, essayType, topic } = get()
    if (text.trim().length < 100) {
      set({ error: 'Минимум 100 символов для проверки.' })
      return
    }
    set({ loading: true, error: null, showResult: true })
    try {
      const res = await fetch(`${API_BASE}/api/v1/essay/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          subject,
          essay_type: essayType,
          topic: topic.trim(),
        }),
      })
      if (!res.ok) {
        let d
        try { d = await res.json() } catch { d = {} }
        throw new Error(d?.detail || 'Ошибка проверки')
      }
      const data = await res.json()
      const result = normalizeResult(data)
      if (!result) throw new Error('Пустой ответ от сервера')
      
      // Record to progress store — always record, never swallow errors silently
      const { text: essayText, subject: essaySubject, topic: essayTopic } = get()
      try {
        useProgressStore.getState().recordCheck(
          result.total_score || 0,
          result.max_score || 22,
          essaySubject,
          essayTopic,
          result.criteria,
        )
      } catch (e) { console.error('[ProgressStore] recordCheck failed:', e) }
      
      set({ result, loading: false, showReveal: true })
    } catch (e) {
      set({ error: e?.message || 'Неизвестная ошибка', loading: false, showResult: false })
    }
  },

  // OCR check — runs in background, persists across navigation
  checkImages: async (formData, pageCount) => {
    set({ ocrStatus: 'loading', ocrError: null, ocrPagesCount: pageCount })
    try {
      const res = await fetch(`${API_BASE}/api/v1/essay/check-images`, {
        method: 'POST',
        body: formData,
      })
      let data
      try { data = await res.json() } catch { throw new Error('Сервер вернул невалидный ответ') }

      if (!res.ok) {
        throw new Error(data?.detail || 'Ошибка распознавания')
      }
      // Store OCR result + auto-fill text
      const newState = {
        ocrStatus: 'done',
        ocrResult: data || {},
        ocrError: null,
      }
      if (data?.ocr_text) {
        newState.text = data.ocr_text
        newState.photoMode = false
      }
      // If OCR included full check result, show it directly
      if (data?.result) {
        const normalizedOcrResult = normalizeResult(data.result)
        newState.result = normalizedOcrResult
        newState.showResult = true
        newState.showReveal = true

        // Record OCR check result to progress store too
        try {
          const { subject: ocrSubject, topic: ocrTopic } = get()
          useProgressStore.getState().recordCheck(
            normalizedOcrResult.total_score || 0,
            normalizedOcrResult.max_score || 22,
            ocrSubject,
            ocrTopic,
            normalizedOcrResult.criteria,
          )
        } catch (e) { console.error('[ProgressStore] OCR recordCheck failed:', e) }
      }
      set(newState)
    } catch (e) {
      set({ ocrStatus: 'error', ocrError: e?.message || 'Ошибка распознавания' })
    }
  },

  // Reset OCR
  resetOcr: () => set({ ocrStatus: 'idle', ocrResult: null, ocrError: null, ocrPagesCount: 0 }),

  // Reset result
  resetResult: () => set({ result: null, showResult: false, showReveal: false, error: null }),
}))
