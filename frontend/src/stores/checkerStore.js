import { create } from 'zustand'

const API_BASE = import.meta.env.VITE_API_URL || ''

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
        const d = await res.json().catch(() => ({}))
        throw new Error(d.detail || 'Ошибка проверки')
      }
      const data = await res.json()
      set({ result: data, loading: false, showReveal: true })
    } catch (e) {
      set({ error: e.message, loading: false, showResult: false })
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
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Ошибка распознавания')
      }
      // Store OCR result + auto-fill text
      const newState = {
        ocrStatus: 'done',
        ocrResult: data,
        ocrError: null,
      }
      if (data.ocr_text) {
        newState.text = data.ocr_text
        newState.photoMode = false
      }
      // If OCR included full check result, show it directly
      if (data?.result) {
        newState.result = data.result
        newState.showResult = true
        newState.showReveal = true
      }
      set(newState)
    } catch (e) {
      set({ ocrStatus: 'error', ocrError: e.message })
    }
  },

  // Reset OCR
  resetOcr: () => set({ ocrStatus: 'idle', ocrResult: null, ocrError: null, ocrPagesCount: 0 }),

  // Reset result
  resetResult: () => set({ result: null, showResult: false, showReveal: false, error: null }),
}))
