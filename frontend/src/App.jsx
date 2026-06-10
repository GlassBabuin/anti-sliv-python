import React, { Suspense, lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'

import { ToastContainer } from './components/ui/Toast'
import { useUIStore } from './stores/uiStore'

const Layout = lazy(() => import('./components/layout/Layout').then((module) => ({ default: module.Layout })))
const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const CheckerPage = lazy(() => import('./pages/CheckerPage').then((module) => ({ default: module.CheckerPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const TrainerPage = lazy(() => import('./pages/TrainerPage').then((module) => ({ default: module.TrainerPage })))
const ExamPage = lazy(() => import('./pages/ExamPage').then((module) => ({ default: module.ExamPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((module) => ({ default: module.RegisterPage })))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

function AppFallback() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-border-default bg-bg-elevated p-6">
        <div className="h-4 w-32 rounded bg-bg-active animate-pulse mb-4" />
        <div className="h-4 w-full rounded bg-bg-active animate-pulse mb-2" />
        <div className="h-4 w-4/5 rounded bg-bg-active animate-pulse" />
      </div>
    </div>
  )
}

function App() {
  const hydrateUI = useUIStore((s) => s.hydrateUI)

  useEffect(() => {
    hydrateUI()
  }, [hydrateUI])

  return (
    <div className="min-h-screen bg-bg-base text-text-primary">
      <ToastContainer />
      <Suspense fallback={<AppFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="checker" element={<CheckerPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="trainer" element={<TrainerPage />} />
            <Route path="exam" element={<ExamPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App
