import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, ArrowLeft, Search } from 'lucide-react'
import { Card, Button } from '../components/ui'

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card glass className="w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-active flex items-center justify-center mx-auto mb-6">
            <Search className="w-8 h-8 text-text-tertiary" />
          </div>
          <h1 className="text-6xl font-bold font-mono text-text-primary mb-2">404</h1>
          <h2 className="text-xl font-semibold text-text-secondary mb-4">Страница не найдена</h2>
          <p className="text-text-tertiary mb-8">
            Возможно, страница была перемещена или удалена.
          </p>
          <Link to="/">
            <Button size="lg">
              <ArrowLeft className="w-4 h-4" />
              На главную
            </Button>
          </Link>
        </Card>
      </motion.div>
    </div>
  )
}