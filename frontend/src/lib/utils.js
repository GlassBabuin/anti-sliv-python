export function cn(...inputs) {
  return inputs.filter(Boolean).join(' ')
}

export function formatNumber(n) {
  return new Intl.NumberFormat('ru-RU').format(n)
}

export function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatDateTime(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function truncate(str, len) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '...' : str
}

export function getScoreColor(score, max) {
  const pct = max > 0 ? score / max : 0
  if (pct === 1) return 'text-score-perfect'
  if (pct > 0.5) return 'text-score-warning'
  return 'text-score-bad'
}

export function getScoreBg(score, max) {
  const pct = max > 0 ? score / max : 0
  if (pct === 1) return 'bg-score-perfect'
  if (pct > 0.5) return 'bg-score-warning'
  return 'bg-score-bad'
}