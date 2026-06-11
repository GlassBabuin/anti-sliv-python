import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Persisted progress store — survives page refresh & navigation.
 * Tracks all user check/exam history locally.
 */

const ACHIEVEMENTS_DEF = [
  { id: 'first_check', name: 'Первое сочинение', icon: 'CheckCircle2', xp: 50, condition: s => s.totalChecks >= 1 },
  { id: 'five_checks', name: '5 проверок', icon: 'BookOpen', xp: 100, condition: s => s.totalChecks >= 5 },
  { id: 'ten_checks', name: '10 проверок', icon: 'BookOpen', xp: 150, condition: s => s.totalChecks >= 10 },
  { id: 'streak_3', name: 'Серия 3 дня', icon: 'Flame', xp: 75, condition: s => s.streak >= 3 },
  { id: 'streak_7', name: 'Серия 7 дней', icon: 'Flame', xp: 150, condition: s => s.streak >= 7 },
  { id: 'score_15', name: '15+ баллов', icon: 'TrendingUp', xp: 120, condition: s => s.bestScore >= 15 },
  { id: 'score_20', name: '20+ баллов', icon: 'Trophy', xp: 200, condition: s => s.bestScore >= 20 },
  { id: 'score_perfect', name: 'Максимальный балл', icon: 'Star', xp: 500, condition: s => s.bestScore >= 22 },
  { id: 'first_exam', name: 'Первый экзамен', icon: 'Clock', xp: 80, condition: s => s.examCount >= 1 },
  { id: 'five_exams', name: '5 экзаменов', icon: 'Clock', xp: 200, condition: s => s.examCount >= 5 },
  { id: 'master_word', name: 'Мастер слова', icon: 'Sparkles', xp: 300, condition: s => s.totalChecks >= 20 && s.bestScore >= 18 },
  { id: 'expert', name: 'Эксперт', icon: 'Award', xp: 500, condition: s => s.totalChecks >= 30 && s.avgScore >= 17 },
]

const XP_PER_LEVEL = 200

function calcLevel(xp) {
  if (xp <= 0) return 1
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

function calcXpToNext(xp) {
  return XP_PER_LEVEL - (xp % XP_PER_LEVEL)
}

export const useProgressStore = create(
  persist(
    (set, get) => ({
      // Core counters
      totalChecks: 0,
      examCount: 0,
      totalXP: 0,
      bestScore: 0,
      avgScore: 0,
      streak: 0,
      lastCheckDate: null, // ISO date string

      // History of all checks (last 50)
      checkHistory: [],   // [{ id, date, score, maxScore, subject, topic, criteriaSummary }]
      // History of exams (last 20)
      examHistory: [],    // [{ id, date, score, maxScore, timeTaken, topic }]

      // Unlocked achievement IDs
      unlockedAchievements: [],

      // Criteria stats — aggregated across all checks
      criteriaStats: {},  // { K1: { total, max, count }, K2: ... }

      // --- Derived (use as functions, not getters) ---
      getLevel: () => calcLevel(get().totalXP),
      getXpToNext: () => calcXpToNext(get().totalXP),
      getXpInCurrentLevel: () => get().totalXP % XP_PER_LEVEL,

      // --- Actions ---

      /** Record a completed essay check */
      recordCheck: (score, maxScore, subject, topic, criteria) => {
        const s = get()
        const id = 'chk_' + Date.now()
        const date = new Date().toISOString()

        // Update streak
        const today = new Date().toISOString().slice(0, 10)
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
        let newStreak = s.streak
        if (s.lastCheckDate === today) {
          // Same day — no change
        } else if (s.lastCheckDate === yesterday) {
          newStreak = s.streak + 1
        } else {
          newStreak = 1
        }

        // Update average
        const totalScoreSum = (s.avgScore * s.totalChecks) + score
        const newTotalChecks = s.totalChecks + 1
        const newAvg = totalScoreSum / newTotalChecks

        // Update criteria stats
        const newCriteriaStats = { ...s.criteriaStats }
        if (Array.isArray(criteria)) {
          for (const c of criteria) {
            const key = c.id || 'K?'
            if (!newCriteriaStats[key]) {
              newCriteriaStats[key] = { total: 0, max: 0, count: 0, name: c.name || key }
            }
            newCriteriaStats[key].total += (c.score || 0)
            newCriteriaStats[key].max += (c.max_score || 0)
            newCriteriaStats[key].count += 1
          }
        }

        // XP reward
        const xpEarned = 20 + Math.round(score * 2)

        // New check history entry
        const criteriaSummary = Array.isArray(criteria) ? criteria.map(c => ({
          id: c.id, name: c.name, score: c.score, max_score: c.max_score,
        })) : []

        const checkEntry = { id, date, score, maxScore: maxScore || 22, subject: subject || 'russian', topic: topic || '', criteriaSummary }
        const newHistory = [checkEntry, ...s.checkHistory].slice(0, 50)

        // Check for new achievements
        const newState = {
          totalChecks: newTotalChecks,
          totalXP: s.totalXP + xpEarned,
          bestScore: Math.max(s.bestScore, score),
          avgScore: Math.round(newAvg * 10) / 10,
          streak: newStreak,
          lastCheckDate: today,
          checkHistory: newHistory,
          criteriaStats: newCriteriaStats,
        }

        // Unlock new achievements
        const unlocked = [...s.unlockedAchievements]
        for (const ach of ACHIEVEMENTS_DEF) {
          if (!unlocked.includes(ach.id) && ach.condition(newState)) {
            unlocked.push(ach.id)
            newState.totalXP += ach.xp
          }
        }
        newState.unlockedAchievements = unlocked

        set(newState)
      },

      /** Record a completed exam */
      recordExam: (score, maxScore, timeTaken, topic, criteria) => {
        const s = get()
        const id = 'exam_' + Date.now()
        const date = new Date().toISOString()

        const examEntry = { id, date, score, maxScore: maxScore || 22, timeTaken: timeTaken || 0, topic: topic || '' }
        const newExamHistory = [examEntry, ...s.examHistory].slice(0, 20)

        // Also update criteria stats if criteria provided
        const newCriteriaStats = { ...s.criteriaStats }
        if (Array.isArray(criteria)) {
          for (const c of criteria) {
            const key = c.id || 'K?'
            if (!newCriteriaStats[key]) {
              newCriteriaStats[key] = { total: 0, max: 0, count: 0, name: c.name || key }
            }
            newCriteriaStats[key].total += (c.score || 0)
            newCriteriaStats[key].max += (c.max_score || 0)
            newCriteriaStats[key].count += 1
          }
        }

        // Update best/avg score
        const newTotalChecks = s.totalChecks  // exams also count toward total activity
        const newBestScore = Math.max(s.bestScore, score)

        // Update streak for exams too
        const today = new Date().toISOString().slice(0, 10)
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
        let newStreak = s.streak
        if (s.lastCheckDate === today) {
          // Already checked in today
        } else if (s.lastCheckDate === yesterday) {
          newStreak = s.streak + 1
        } else {
          newStreak = 1
        }

        const xpEarned = 30 + Math.round((score || 0) * 1.5)

        const newState = {
          examCount: s.examCount + 1,
          totalXP: s.totalXP + xpEarned,
          bestScore: newBestScore,
          streak: newStreak,
          lastCheckDate: today,
          criteriaStats: newCriteriaStats,
          examHistory: newExamHistory,
        }

        // Check achievements
        const unlocked = [...s.unlockedAchievements]
        for (const ach of ACHIEVEMENTS_DEF) {
          if (!unlocked.includes(ach.id) && ach.condition(newState)) {
            unlocked.push(ach.id)
            newState.totalXP += ach.xp
          }
        }
        newState.unlockedAchievements = unlocked

        set(newState)
      },

      /** Add XP from trainer or other sources */
      addXP: (amount) => set(s => ({ totalXP: s.totalXP + amount })),

      /** Get achievements list with unlock status */
      getAchievements: () => {
        const unlocked = get().unlockedAchievements
        return ACHIEVEMENTS_DEF.map(a => ({
          ...a,
          is_unlocked: unlocked.includes(a.id),
        }))
      },

      /** Get focus areas — criteria with lowest score ratio */
      getFocusAreas: () => {
        const stats = get().criteriaStats
        const areas = []
        for (const [key, val] of Object.entries(stats)) {
          if (val.count === 0) continue
          const avgScore = val.total / val.count
          const avgMax = val.max / val.count
          const ratio = avgMax > 0 ? avgScore / avgMax : 0
          const potentialGain = Math.round((avgMax - avgScore) * 10) / 10
          areas.push({
            id: key,
            name: val.name || key,
            currentScore: Math.round(avgScore * 10) / 10,
            maxScore: Math.round(avgMax * 10) / 10,
            ratio,
            potentialGain: potentialGain > 0 ? potentialGain : 0,
          })
        }
        return areas.sort((a, b) => a.ratio - b.ratio).slice(0, 5)
      },

      /** Get progress chart data */
      getProgressData: () => {
        return get().checkHistory.map(c => ({
          date: c.date?.slice(0, 10) || '',
          total_score: c.score || 0,
          max_score: c.maxScore || 22,
        })).reverse()
      },

      /** Reset everything */
      resetProgress: () => set({
        totalChecks: 0,
        examCount: 0,
        totalXP: 0,
        bestScore: 0,
        avgScore: 0,
        streak: 0,
        lastCheckDate: null,
        checkHistory: [],
        examHistory: [],
        unlockedAchievements: [],
        criteriaStats: {},
      }),
    }),
    {
      name: 'anti-sliv-progress',
    }
  )
)

export { ACHIEVEMENTS_DEF, XP_PER_LEVEL, calcLevel, calcXpToNext }
