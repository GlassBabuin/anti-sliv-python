import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const applyTheme = (theme) => {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', theme)
}

export const useUIStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',
      sidebarOpen: false,
      toasts: [],
      token: null,
      user: null,
      isAuthenticated: false,

      hydrateUI: () => {
        const { theme } = get()
        applyTheme(theme || 'dark')
      },

      setTheme: (theme) => {
        applyTheme(theme)
        set({ theme })
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        applyTheme(next)
        set({ theme: next })
      },

      login: (token, user) => set({
        token,
        user,
        isAuthenticated: Boolean(token && user),
      }),

      logout: () => set({
        token: null,
        user: null,
        isAuthenticated: false,
      }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      _openChatFn: null,
      setOpenChatFn: (fn) => set({ _openChatFn: fn }),
      openChat: () => {
        const fn = get()._openChatFn
        if (fn) fn()
      },

      addToast: (toast) => set((state) => ({
        toasts: [...state.toasts, { id: Date.now() + Math.random(), ...toast }],
      })),

      removeToast: (id) => set((state) => ({
        toasts: state.toasts.filter((toast) => toast.id !== id),
      })),

      // Global casino hint state — any component can show casino suggestions
      casinoHint: false, // true = show casino suggestion
      casinoHintMessage: '', // optional custom message
      setCasinoHint: (visible, message = '') => set({ casinoHint: visible, casinoHintMessage: message }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.hydrateUI?.()
      },
    }
  )
)
