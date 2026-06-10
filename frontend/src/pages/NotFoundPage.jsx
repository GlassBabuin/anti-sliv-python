import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Search } from 'lucide-react'
import { Button, Card } from '../components/ui'

export function NotFoundPage() {
  return (
    <motion.div
      className="min-h-screen bg-bg-base flex items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="max-w-md mx-auto p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary-subtle flex items-center justify-center mx-auto mb-6">
          <Search className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-6xl font-extrabold font-mono text-text-primary mb-4">404</h1>
        <p className="text-lg text-text-secondary mb-8">Страница не найдена</p>
        <Link to="/">
          <Button size="lg">
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Button>
        </Link>
      </Card>
    </motion.div>
  )
}
