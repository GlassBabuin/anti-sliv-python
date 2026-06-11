import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCasinoStore = create(
  persist(
    (set, get) => ({
      balance: 1000,
      history: [],
      totalWon: 0,
      totalLost: 0,
      spins: 0,

      addBalance: (amount) => set((s) => {
        const history = [{ type: amount > 0 ? 'win' : 'loss', amount, time: Date.now() }, ...s.history].slice(0, 50)
        return {
          balance: s.balance + amount,
          history,
          totalWon: amount > 0 ? s.totalWon + amount : s.totalWon,
          totalLost: amount < 0 ? s.totalLost + Math.abs(amount) : s.totalLost,
          spins: s.spins + 1,
        }
      }),

      canAfford: (amount) => get().balance >= amount,

      resetBalance: () => set({ balance: 1000, history: [], totalWon: 0, totalLost: 0, spins: 0 }),
    }),
    { name: 'casino-e-points' }
  )
)
