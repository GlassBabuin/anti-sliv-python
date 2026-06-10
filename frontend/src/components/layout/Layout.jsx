import React from 'react'
import { Outlet } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg-base">
      {/* Background decorative blurs */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.12),transparent_55%)]" />
      <div className="pointer-events-none absolute right-[-120px] top-[120px] h-[320px] w-[320px] rounded-full bg-primary/5 blur-[100px]" />
      <div className="pointer-events-none absolute left-[-140px] top-[420px] h-[260px] w-[260px] rounded-full bg-accent/4 blur-[100px]" />
      <Navbar />
      <main className="relative z-10 flex-1 pt-24">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
