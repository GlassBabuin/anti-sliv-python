import React from 'react'
import { Outlet } from 'react-router-dom'

import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg-base">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.18),transparent_54%)]" />
      <div className="pointer-events-none absolute right-[-120px] top-[120px] h-[320px] w-[320px] rounded-full bg-accent/8 blur-3xl" />
      <div className="pointer-events-none absolute left-[-140px] top-[420px] h-[260px] w-[260px] rounded-full bg-info/6 blur-3xl" />
      <Navbar />
      <main className="relative z-10 flex-1 pt-24">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
