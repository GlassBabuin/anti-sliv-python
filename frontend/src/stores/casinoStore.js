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
        // Safety: ensure amount is a number, prevent NaN/negative from propagating
        const safeAmount = typeof amount === 'number' && isFinite(amount) ? amount : 0
        const newBalance = Math.max(0, s.balance + safeAmount)
        const history = [{ type: safeAmount > 0 ? 'win' : 'loss', amount: Math.abs(safeAmount), time: Date.now() }, ...s.history].slice(0, 50)
        return {
          balance: newBalance,
          history,
          totalWon: safeAmount > 0 ? s.totalWon + safeAmount : s.totalWon,
          totalLost: safeAmount < 0 ? s.totalLost + Math.abs(safeAmount) : s.totalLost,
          spins: s.spins + 1,
        }
      }),

      canAfford: (amount) => {
        const safeAmount = typeof amount === 'number' && isFinite(amount) ? amount : 0
        return get().balance >= safeAmount
      },

      resetBalance: () => set({ balance: 1000, history: [], totalWon: 0, totalLost: 0, spins: 0 }),
    }),
    { name: 'casino-e-points' }
  )
)
