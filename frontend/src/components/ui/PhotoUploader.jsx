import React, { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Upload, X, Image as ImageIcon, Loader2, AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { Card, Button, Badge, ProgressBar } from '../ui'
import { cn } from '../../lib/utils'
import { CasinoBanner } from '../casino/CasinoSuggestion'

const API_BASE = import.meta.env.VITE_API_URL || ''
const MAX_PAGES = 3
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export function PhotoUploader({ onTextReady, disabled }) {
  const [pages, setPages] = useState([]) // { file, preview, status: 'pending'|'loading'|'done'|'error' }
  const [processing, setProcessing] = useState(false)
  const [ocrResult, setOcrResult] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef(null)
  const cameraRef = useRef(null)

  const addFiles = useCallback((files) => {
    const newPages = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > MAX_FILE_SIZE) {
        setError(`Файл ${file.name} слишком большой (макс. 10 МБ)`)
        continue
      }
      const preview = URL.createObjectURL(file)
      newPages.push({ file, preview, status: 'pending' })
    }
    setPages(prev => {
      const combined = [...prev, ...newPages].slice(0, MAX_PAGES)
      return combined
    })
    setError(null)
  }, [])

  const removePage = (idx) => {
    setPages(prev => {
      const next = [...prev]
      URL.revokeObjectURL(next[idx].preview)
      next.splice(idx, 1)
      return next
    })
  }

  const handleFileChange = (e) => {
    if (e.target.files) addFiles(Array.from(e.target.files))
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (e.dataTransfer.files) addFiles(Array.from(e.dataTransfer.files))
  }

  const processPhotos = async () => {
    if (pages.length === 0) return
    setProcessing(true)
    setError(null)
    setOcrResult(null)

    // Update page statuses
    setPages(prev => prev.map(p => ({ ...p, status: 'loading' })))

    try {
      const formData = new FormData()
      pages.forEach(p => formData.append('images', p.file))
      formData.append('subject', 'russian')

      const res = await fetch(`${API_BASE}/api/v1/essay/check-images`, {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Ошибка распознавания')
      }

      setOcrResult(data)
      setPages(prev => prev.map(p => ({ ...p, status: 'done' })))

      // Auto-send recognized text to parent
      if (data.ocr_text && onTextReady) {
        onTextReady(data.ocr_text, data)
      }
    } catch (e) {
      setError(e.message)
      setPages(prev => prev.map(p => ({ ...p, status: 'error' })))
    } finally {
      setProcessing(false)
    }
  }

  const confidence = ocrResult?.ocr_confidence || 0
  const confVariant = confidence >= 0.8 ? 'success' : confidence >= 0.6 ? 'warning' : 'error'
  const confLabel = confidence >= 0.8 ? 'Отлично' : confidence >= 0.6 ? 'Хорошо' : confidence >= 0.4 ? 'Средне' : 'Слабо'

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={cn(
          'relative rounded-2xl border-2 border-dashed transition-all duration-300',
          pages.length >= MAX_PAGES
            ? 'border-border-default bg-bg-elevated/30 cursor-not-allowed'
            : 'border-primary/30 bg-primary/[0.03] hover:border-primary/50 hover:bg-primary/[0.06] cursor-pointer',
          processing && 'pointer-events-none opacity-60',
        )}
        onClick={() => pages.length < MAX_PAGES && !processing && fileRef.current?.click()}
      >
        <div className="p-6 text-center">
          <motion.div
            animate={pages.length === 0 ? { y: [0, -4, 0] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary/20"
          >
            <Camera className="w-8 h-8 text-white" />
          </motion.div>
          <p className="text-sm font-semibold text-text-primary mb-1">
            {pages.length === 0
              ? 'Сфотографируй тетрадь'
              : `${pages.length}/${MAX_PAGES} стр. — ${pages.length < MAX_PAGES ? 'ещё можно добавить' : 'максимум'}`}
          </p>
          <p className="text-xs text-text-tertiary">
            Перетащи фото сюда или нажми для выбора • JPG, PNG • до 10 МБ
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
          disabled={disabled || processing || pages.length >= MAX_PAGES}
        />
      </div>

      {/* Page previews */}
      <AnimatePresence>
        {pages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-3 gap-3">
              {pages.map((page, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative group"
                >
                  <div className="aspect-[3/4] rounded-xl overflow-hidden border border-border-default bg-bg-elevated">
                    <img
                      src={page.preview}
                      alt={`Страница ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {/* Overlay */}
                    <div className={cn(
                      'absolute inset-0 flex items-center justify-center transition-all',
                      page.status === 'loading' && 'bg-bg-base/60 backdrop-blur-sm',
                      page.status === 'done' && 'bg-success/10',
                      page.status === 'error' && 'bg-error/10',
                    )}>
                      {page.status === 'loading' && (
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      )}
                      {page.status === 'done' && (
                        <CheckCircle2 className="w-8 h-8 text-score-perfect" />
                      )}
                      {page.status === 'error' && (
                        <AlertTriangle className="w-8 h-8 text-error" />
                      )}
                    </div>
                  </div>
                  {/* Page number */}
                  <div className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-bg-base/80 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-[10px] font-bold font-mono text-text-primary">{i + 1}</span>
                  </div>
                  {/* Remove button */}
                  {!processing && (
                    <button
                      onClick={(e) => { e.stopPropagation(); removePage(i) }}
                      className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-error/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-error active:scale-90"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  )}
                </motion.div>
              ))}

              {/* Add more placeholder */}
              {pages.length < MAX_PAGES && !processing && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  onClick={() => fileRef.current?.click()}
                  className="aspect-[3/4] rounded-xl border-2 border-dashed border-border-default hover:border-primary/30 hover:bg-primary/[0.03] transition-all flex flex-col items-center justify-center gap-1"
                >
                  <Upload className="w-5 h-5 text-text-tertiary" />
                  <span className="text-[10px] text-text-tertiary">Ещё</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OCR Quality Report */}
      <AnimatePresence>
        {ocrResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                  confidence >= 0.6 ? 'bg-success/10' : 'bg-warning/10',
                )}>
                  <Sparkles className={cn('w-5 h-5', confidence >= 0.6 ? 'text-score-perfect' : 'text-warning')} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-text-primary">Качество распознавания</p>
                    <Badge variant={confVariant}>{confLabel} {Math.round(confidence * 100)}%</Badge>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">{ocrResult.ocr_quality}</p>
                  {ocrResult.ocr_pages?.length > 0 && (
                    <div className="mt-2 flex gap-3 text-[10px] text-text-tertiary">
                      {ocrResult.ocr_pages.map((p, i) => (
                        <span key={i}>
                          Стр. {p.page}: {p.words || 0} сл.
                        </span>
                      ))}
                    </div>
                  )}
                  {ocrResult.ocr_warnings?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {ocrResult.ocr_warnings.map((w, i) => (
                        <p key={i} className="text-[10px] text-warning flex items-start gap-1">
                          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                          {w}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-error/20 bg-error/5 p-3 text-xs text-error flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          {error}
        </motion.div>
      )}

      {/* Process button */}
      {pages.length > 0 && (
        <div className="space-y-3">
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button
              size="lg"
              onClick={processPhotos}
              disabled={processing || pages.length === 0}
              loading={processing}
              className="w-full shadow-primary"
            >
              {!processing && <Camera className="w-5 h-5" />}
              {processing ? 'Распознаю текст...' : `Распознать и проверить (${pages.length} стр.)`}
            </Button>
          </motion.div>
          <CasinoBanner visible={processing} message="OCR распознаёт текст — пока можно поиграть! 🎰" />
        </div>
      )}
    </div>
  )
}
