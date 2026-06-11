import React, { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'

import { ToastContainer } from './components/ui/Toast'
import { FloatingChatButton } from './components/ui/FloatingChatButton'
import { useUIStore } from './stores/uiStore'

import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { CheckerPage } from './pages/CheckerPage'
import { CasinoPage } from './pages/CasinoPage'
import { DashboardPage } from './pages/DashboardPage'
import { TrainerPage } from './pages/TrainerPage'
import { ExamPage } from './pages/ExamPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  const hydrateUI = useUIStore((s) => s.hydrateUI)

  useEffect(() => {
    hydrateUI()
  }, [hydrateUI])

  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="checker" element={<CheckerPage />} />
          <Route path="casino" element={<CasinoPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="trainer" element={<TrainerPage />} />
          <Route path="exam" element={<ExamPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <FloatingChatButton />
    </div>
  )
}

export default App
