import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to top on every route change.
 * Handles both window scroll and scrollable layout containers.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Scroll window
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

    // Also scroll any scrollable parent containers (layout wrapper, main, etc.)
    const mainEl = document.querySelector('main')
    if (mainEl) {
      mainEl.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    // Fallback: scroll all scrollable parents
    const scrollableParents = document.querySelectorAll('[style*="overflow"]')
    scrollableParents.forEach(el => {
      el.scrollTop = 0
    })
  }, [pathname])

  return null
}
