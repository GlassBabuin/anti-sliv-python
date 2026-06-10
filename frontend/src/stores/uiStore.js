import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: false,
      toasts: [],

      setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme)
        set({ theme })
      },

      toggleTheme: () => set((s) => {
        const next = s.theme === 'dark' ? 'light' : 'dark'
        document.documentElement.setAttribute('data-theme', next)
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
    { name: 'ui-storage' }
  )
)
