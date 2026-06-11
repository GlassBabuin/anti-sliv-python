import { create } from 'zustand'
import { persist } from 'zustand/middleware'

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: false,
      toasts: [],
      token: null,
      user: null,

      login: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),

      setTheme: (theme) => {
        applyTheme(theme)
        set({ theme })
      },

      toggleTheme: () => set((s) => {
        const next = s.theme === 'dark' ? 'light' : 'dark'
        applyTheme(next)
        return { theme: next }
      }),

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      addToast: (toast) => set((s) => ({
        toasts: [...s.toasts, { id: Date.now(), ...toast }]
      })),

      removeToast: (id) => set((s) => ({
        toasts: s.toasts.filter(t => t.id !== id)
      })),
    }),
    {
      name: 'ui-storage',
      partialize: (s) => ({ theme: s.theme, token: s.token, user: s.user }),
      onRehydrateStorage: () => (state) => {
        // Применяем сохранённую тему к <html> после восстановления из localStorage
        applyTheme(state?.theme || 'dark')
      },
    }
  )
)