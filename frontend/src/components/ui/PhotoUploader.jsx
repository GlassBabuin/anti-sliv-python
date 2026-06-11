import React, { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Upload, X, Image as ImageIcon, Loader2, AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { Card, Button, Badge, ProgressBar } from '../ui'
import { cn } from '../../lib/utils'
import { CasinoBanner } from '../casino/CasinoSuggestion'
import { useCheckerStore } from '../../stores/checkerStore'

const MAX_PAGES = 3
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10 MB

export function PhotoUploader({ onTextReady, disabled }) {
  const [pages, setPages] = useState([]) // { file, preview, status }
  const [localError, setLocalError] = useState(null)
  const fileRef = useRef(null)

  // Read OCR status from global store — persists across navigation
  const ocrStatus = useCheckerStore(s => s.ocrStatus)
  const ocrResult = useCheckerStore(s => s.ocrResult)
  const ocrError = useCheckerStore(s => s.ocrError)
  const processing = ocrStatus === 'loading'

  const addFiles = useCallback((files) => {
    const newPages = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > MAX_FILE_SIZE) {
        setLocalError(`Файл ${file.name} слишком большой (макс. 10 МБ)`)
        continue
      }
      const preview = URL.createObjectURL(file)
      newPages.push({ file, preview, status: 'pending' })
    }
    setPages(prev => {
      const combined = [...prev, ...newPages].slice(0, MAX_PAGES)
      return combined
    })
    setLocalError(null)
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
    setLocalError(null)

    // Mark local pages as loading
    setPages(prev => prev.map(p => ({ ...p, status: 'loading' })))

    // Build FormData and delegate to store — fetch runs in background even if we navigate away
    const formData = new FormData()
    pages.forEach(p => formData.append('images', p.file))
    formData.append('subject', 'russian')

    // Call store method — this persists across navigation
    await useCheckerStore.getState().checkImages(formData, pages.length)

    // Update local page statuses based on store result
    const result = useCheckerStore.getState().ocrStatus
    if (result === 'done') {
      setPages(prev => prev.map(p => ({ ...p, status: 'done' })))
      const ocrData = useCheckerStore.getState().ocrResult
      if (ocrData?.ocr_text && onTextReady) {
        onTextReady(ocrData.ocr_text, ocrData)
      }
    } else {
      setPages(prev => prev.map(p => ({ ...p, status: 'error' })))
    }
  }

  const confidence = ocrResult?.ocr_confidence || 0
  const confVariant = confidence >= 0.8 ? 'success' : confidence >= 0.6 ? 'warning' : 'error'
  const confLabel = confidence >= 0.8 ? 'Отлично' : confidence >= 0.6 ? 'Хорошо' : confidence >= 0.4 ? 'Средне' : 'Слабо'

  // If OCR was done in background while we were away, show the result
  const showOcrResult = ocrStatus === 'done' && ocrResult

  return (
    <div className="space-y-4">
      {/* If OCR is loading in background (user came back after navigating away) */}
      {processing && pages.length === 0 && (
        <Card className="p-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-text-secondary">Распознаю текст с фото...</p>
          <p className="text-xs text-text-tertiary mt-1">Можно уйти на другую вкладку — результат сохранится</p>
          <CasinoBanner visible={true} message="OCR распознаёт текст — пока можно поиграть! 🎰" />
        </Card>
      )}

      {/* If OCR completed in background while away */}
      {ocrStatus === 'done' && ocrResult && pages.length === 0 && (
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-score-perfect" />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">Текст распознан!</p>
              <p className="text-xs text-text-tertiary">Найдено {ocrResult.ocr_text?.trim().split(/\s+/).length || 0} слов</p>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-bg-base border border-border-default">
            <p className="text-xs text-text-secondary line-clamp-4">{ocrResult.ocr_text?.slice(0, 300)}...</p>
          </div>
          <div className="flex gap-2 mt-3">
            <Button size="sm" onClick={() => useCheckerStore.getState().resetOcr()} variant="secondary" className="flex-1">
              Новый снимок
            </Button>
          </div>
        </Card>
      )}

      {/* Normal flow — drop zone and page previews */}
      {!(processing && pages.length === 0) && ocrStatus !== 'done' && (
        <>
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
                        <div className={cn(
                          'absolute inset-0 flex items-center justify-center transition-all',
                          page.status === 'loading' && 'bg-bg-base/60 backdrop-blur-sm',
                          page.status === 'done' && 'bg-success/10',
                          page.status === 'error' && 'bg-error/10',
                        )}>
                          {page.status === 'loading' && <Loader2 className="w-8 h-8 animate-spin text-primary" />}
                          {page.status === 'done' && <CheckCircle2 className="w-8 h-8 text-score-perfect" />}
                          {page.status === 'error' && <AlertTriangle className="w-8 h-8 text-error" />}
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-bg-base/80 backdrop-blur-sm flex items-center justify-center">
                        <span className="text-[10px] font-bold font-mono text-text-primary">{i + 1}</span>
                      </div>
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
            {showOcrResult && (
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
                            <span key={i}>Стр. {p.page}: {p.words || 0} сл.</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error from store */}
          {ocrError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-error/20 bg-error/5 p-3 text-xs text-error flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {ocrError}
            </motion.div>
          )}

          {/* Local error (file too big etc) */}
          {localError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-error/20 bg-error/5 p-3 text-xs text-error flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {localError}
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
        </>
      )}
    </div>
  )
}
