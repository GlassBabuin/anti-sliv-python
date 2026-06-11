import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  User, Edit3, Save, Camera, Mail, MapPin, GraduationCap,
  BookOpen, Trophy, Star, Clock, Flame, Target, Shield,
  CheckCircle2, XCircle, ChevronRight, ArrowRight, Settings,
  LogOut, Eye, EyeOff, Calendar, Zap, Award, Lock, Unlock,
  TrendingUp, Sparkles,
} from 'lucide-react'
import { Card, Button, Badge, ProgressBar, Input, StatCard } from '../components/ui'
import { cn } from '../lib/utils.js'
import { useUIStore } from '../stores/uiStore'
import { useProgressStore, ACHIEVEMENTS_DEF, XP_PER_LEVEL, calcLevel, calcXpToNext } from '../stores/progressStore'
import { useCasinoStore } from '../stores/casinoStore'

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
}

/* ===== Avatar Component ===== */
function Avatar({ name, size = 'lg', editing, onChangeAvatar }) {
  const initials = (name || 'У')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const colors = [
    'from-blue-500 to-purple-600',
    'from-emerald-500 to-teal-600',
    'from-orange-500 to-red-600',
    'from-pink-500 to-rose-600',
    'from-cyan-500 to-blue-600',
  ]

  const colorIdx = (name || '').length % colors.length
  const sizeClasses = {
    sm: 'w-10 h-10 text-sm',
    md: 'w-16 h-16 text-xl',
    lg: 'w-24 h-24 text-3xl',
  }

  return (
    <motion.div
      whileHover={editing ? { scale: 1.05 } : {}}
      onClick={editing ? onChangeAvatar : undefined}
      className={cn(
        'relative rounded-3xl bg-gradient-to-br flex items-center justify-center font-black text-white shadow-xl',
        colors[colorIdx],
        sizeClasses[size],
        editing && 'cursor-pointer',
      )}
      style={{ boxShadow: '0 12px 32px rgba(0,0,0,0.25)' }}
    >
      {initials}
      {editing && (
        <div className="absolute inset-0 rounded-3xl bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <Camera className="w-6 h-6 text-white" />
        </div>
      )}
    </motion.div>
  )
}

/* ===== Profile Edit Form ===== */
function ProfileEditForm({ profile, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    email: profile.email || '',
    school: profile.school || '',
    city: profile.city || 'Самара',
    targetScore: profile.targetScore || 22,
    examDate: profile.examDate || '',
    bio: profile.bio || '',
  })

  const [showEmail, setShowEmail] = useState(false)

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(form)
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {/* Name */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Имя</label>
        <Input
          value={form.name}
          onChange={e => handleChange('name', e.target.value)}
          placeholder="Как тебя зовут?"
        />
      </div>

      {/* Email */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Email</label>
        <Input
          type="email"
          value={form.email}
          onChange={e => handleChange('email', e.target.value)}
          placeholder="email@example.com"
        />
      </div>

      {/* School */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Школа / Учебное заведение</label>
        <Input
          value={form.school}
          onChange={e => handleChange('school', e.target.value)}
          placeholder="Школа №..."
        />
      </div>

      {/* City */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Город</label>
        <Input
          value={form.city}
          onChange={e => handleChange('city', e.target.value)}
          placeholder="Город"
        />
      </div>

      {/* Target score */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Целевой балл</label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={10}
            max={24}
            value={form.targetScore}
            onChange={e => handleChange('targetScore', parseInt(e.target.value))}
            className="flex-1 accent-primary"
          />
          <span className="text-lg font-black font-mono text-primary w-10 text-right">{form.targetScore}</span>
        </div>
      </div>

      {/* Exam date */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">Дата экзамена</label>
        <Input
          type="date"
          value={form.examDate}
          onChange={e => handleChange('examDate', e.target.value)}
        />
      </div>

      {/* Bio */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2 block">О себе</label>
        <textarea
          value={form.bio}
          onChange={e => handleChange('bio', e.target.value)}
          placeholder="Расскажи о себе..."
          rows={3}
          className="w-full bg-bg-base border border-border-default rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-tertiary transition-all focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/10 resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">
          <Save className="w-4 h-4" /> Сохранить
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Отмена
        </Button>
      </div>
    </motion.form>
  )
}

/* ===== Achievement Showcase ===== */
function AchievementShowcase({ achievements }) {
  const unlocked = achievements.filter(a => a.is_unlocked)
  const total = achievements.length

  return (
    <Card className="p-5">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
        <Award className="w-4 h-4 text-primary" />
        Достижения
        <Badge variant="primary" className="ml-auto">{unlocked.length}/{total}</Badge>
      </h3>

      {unlocked.length === 0 ? (
        <p className="text-sm text-text-tertiary text-center py-4">Проверь первое сочинение, чтобы открыть достижение!</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {unlocked.map((ach) => {
            const icons = { CheckCircle2, BookOpen, Flame, TrendingUp, Zap, Star, Trophy, Award, Clock, Sparkles }
            const Icon = icons[ach.icon] || Star
            return (
              <div key={ach.id} className="p-3 rounded-xl bg-gradient-to-br from-primary/8 to-warm/8 border border-primary/15 text-center">
                <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center mx-auto mb-1.5 shadow-md">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <p className="text-[11px] font-bold text-text-primary truncate">{ach.name}</p>
                <p className="text-[9px] font-mono text-primary">+{ach.xp} XP</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Progress to next */}
      {unlocked.length < total && (
        <div className="mt-4 p-3 rounded-xl bg-bg-base/50 border border-border-default/50">
          <p className="text-[10px] text-text-tertiary uppercase tracking-widest mb-2">До следующего</p>
          <ProgressBar value={unlocked.length} max={total} className="h-2" />
          <p className="text-[10px] text-text-tertiary mt-1.5">{total - unlocked.length} достижений заблокировано</p>
        </div>
      )}
    </Card>
  )
}

/* ===== Exam Countdown ===== */
function ExamCountdown({ examDate }) {
  if (!examDate) return null

  const target = new Date(examDate).getTime()
  const now = Date.now()
  const diff = target - now

  if (diff <= 0) {
    return (
      <Card className="p-4 border-warm/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warm-subtle flex items-center justify-center">
            <Flame className="w-5 h-5 text-warm" />
          </div>
          <div>
            <p className="text-sm font-bold text-text-primary">Экзамен уже прошёл!</p>
            <p className="text-xs text-text-tertiary">Обнови дату, если нужно</p>
          </div>
        </div>
      </Card>
    )
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

  return (
    <Card className="p-4 border-warm/20 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-warm/5 rounded-full blur-2xl pointer-events-none" />
      <div className="relative flex items-center gap-4">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-warm to-error flex items-center justify-center shadow-lg"
          style={{ boxShadow: '0 8px 24px rgba(249,115,22,0.25)' }}
        >
          <Calendar className="w-6 h-6 text-white" />
        </motion.div>
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-0.5">До экзамена</p>
          <p className="text-2xl font-black text-text-primary">
            {days} <span className="text-base font-semibold text-text-secondary">дн.</span>{' '}
            {hours} <span className="text-base font-semibold text-text-secondary">ч.</span>
          </p>
        </div>
        <Badge variant="warm">{new Date(examDate).toLocaleDateString('ru-RU')}</Badge>
      </div>
    </Card>
  )
}

/* ===== MAIN PROFILE PAGE ===== */
export function ProfilePage() {
  const uiUser = useUIStore(s => s.user)
  const logout = useUIStore(s => s.logout)
  const progress = useProgressStore()
  const casino = useCasinoStore()

  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState(() => {
    // Load from localStorage
    try {
      const saved = localStorage.getItem('anti-sliv-profile')
      return saved ? JSON.parse(saved) : {
        name: uiUser?.name || '',
        email: uiUser?.email || '',
        school: '',
        city: 'Самара',
        targetScore: 22,
        examDate: '',
        bio: '',
      }
    } catch {
      return {
        name: uiUser?.name || '',
        email: uiUser?.email || '',
        school: '',
        city: 'Самара',
        targetScore: 22,
        examDate: '',
        bio: '',
      }
    }
  })

  const [avatarIdx, setAvatarIdx] = useState(() => {
    try {
      return parseInt(localStorage.getItem('anti-sliv-avatar') || '0')
    } catch { return 0 }
  })

  const saveProfile = (formData) => {
    const newProfile = { ...profile, ...formData }
    setProfile(newProfile)
    localStorage.setItem('anti-sliv-profile', JSON.stringify(newProfile))
    setEditing(false)
  }

  const changeAvatar = () => {
    const next = (avatarIdx + 1) % 5
    setAvatarIdx(next)
    localStorage.setItem('anti-sliv-avatar', String(next))
  }

  // Stats
  const level = calcLevel(progress.totalXP)
  const xpInLevel = progress.totalXP % XP_PER_LEVEL
  const achievements = progress.getAchievements()
  const displayName = profile.name || uiUser?.name || 'Ученик'

  // Score gap to target
  const scoreGap = Math.max(0, profile.targetScore - progress.bestScore)

  return (
    <motion.div
      className="min-h-screen bg-bg-base py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={stagger}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <motion.div variants={fadeIn}>
          <Card className="p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-warm/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex flex-col sm:flex-row items-center gap-6">
              <Avatar
                name={displayName}
                size="lg"
                editing={editing}
                onChangeAvatar={changeAvatar}
              />

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl font-bold text-text-primary">{displayName}</h1>
                {profile.school && (
                  <p className="text-sm text-text-secondary mt-1 flex items-center gap-1.5 justify-center sm:justify-start">
                    <GraduationCap className="w-3.5 h-3.5" /> {profile.school}
                  </p>
                )}
                {profile.city && (
                  <p className="text-xs text-text-tertiary mt-1 flex items-center gap-1.5 justify-center sm:justify-start">
                    <MapPin className="w-3 h-3" /> {profile.city}
                  </p>
                )}
                {profile.bio && (
                  <p className="text-sm text-text-secondary mt-2 leading-relaxed max-w-md">{profile.bio}</p>
                )}

                <div className="flex items-center gap-3 mt-3 justify-center sm:justify-start">
                  <Badge variant="primary">
                    <Star className="w-3 h-3" /> Уровень {level}
                  </Badge>
                  <Badge variant="warm">
                    <Flame className="w-3 h-3" /> {progress.streak} дн.
                  </Badge>
                </div>
              </div>

              <button
                onClick={() => setEditing(!editing)}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border',
                  editing
                    ? 'bg-primary text-white border-primary shadow-primary'
                    : 'bg-bg-elevated text-text-secondary border-border-default hover:border-primary/30 hover:text-text-primary',
                )}
              >
                {editing ? <><XCircle className="w-4 h-4" /> Закрыть</> : <><Edit3 className="w-4 h-4" /> Редактировать</>}
              </button>
            </div>

            {/* Edit form */}
            <AnimatePresence>
              {editing && (
                <div className="mt-6 pt-6 border-t border-border-default">
                  <ProfileEditForm
                    profile={profile}
                    onSave={saveProfile}
                    onCancel={() => setEditing(false)}
                  />
                </div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>

        {/* Exam countdown */}
        {profile.examDate && (
          <motion.div variants={fadeIn}>
            <ExamCountdown examDate={profile.examDate} />
          </motion.div>
        )}

        {/* Quick stats */}
        <motion.div variants={fadeIn} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Проверок" value={progress.totalChecks} icon={BookOpen} />
          <StatCard label="Лучший балл" value={progress.bestScore > 0 ? `${progress.bestScore}/22` : '—'} icon={Trophy} />
          <StatCard label="Средний" value={progress.avgScore > 0 ? `${progress.avgScore}/22` : '—'} icon={Target} />
          <StatCard label="Экзаменов" value={progress.examCount} icon={Clock} />
        </motion.div>

        {/* XP + Level progress */}
        <motion.div variants={fadeIn}>
          <Card className="p-5 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-primary">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-text-primary">Уровень {level} • {progress.totalXP} XP</span>
                    <span className="text-xs font-mono text-text-tertiary">
                      До {level + 1}: {XP_PER_LEVEL - xpInLevel} XP
                    </span>
                  </div>
                  <ProgressBar value={xpInLevel} max={XP_PER_LEVEL} className="h-3" />
                </div>
              </div>

              {/* Target score gap */}
              {progress.bestScore > 0 && (
                <div className="p-3 rounded-xl bg-bg-base/50 border border-border-default/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-text-secondary">До целевого балла ({profile.targetScore}/22)</span>
                    <Badge variant={scoreGap === 0 ? 'success' : scoreGap <= 3 ? 'warning' : 'error'}>
                      {scoreGap === 0 ? 'Цель достигнута!' : `−${scoreGap} баллов`}
                    </Badge>
                  </div>
                  <ProgressBar value={progress.bestScore} max={profile.targetScore} className="h-2" />
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Casino stats */}
        <motion.div variants={fadeIn}>
          <Card className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
              <span className="text-lg">🎰</span> Казино E-баллов
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-bg-base/50 border border-border-default/50 text-center">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Баланс</p>
                <p className="text-lg font-black text-gold font-mono">{casino.balance}</p>
              </div>
              <div className="p-3 rounded-xl bg-bg-base/50 border border-border-default/50 text-center">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Выиграно</p>
                <p className="text-lg font-black text-score-perfect font-mono">{casino.totalWon}</p>
              </div>
              <div className="p-3 rounded-xl bg-bg-base/50 border border-border-default/50 text-center">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary mb-1">Спинов</p>
                <p className="text-lg font-black text-primary font-mono">{casino.spins}</p>
              </div>
            </div>
            <Link to="/casino" className="block mt-3">
              <Button variant="secondary" className="w-full">
                Открыть казино <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </motion.div>

        {/* Achievements */}
        <motion.div variants={fadeIn}>
          <AchievementShowcase achievements={achievements} />
        </motion.div>

        {/* Quick links */}
        <motion.div variants={fadeIn}>
          <Card className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-4">
              <Zap className="w-4 h-4 text-primary" /> Быстрый доступ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { to: '/checker', icon: BookOpen, label: 'Проверить сочинение', color: 'text-primary' },
                { to: '/exam', icon: Clock, label: 'Начать экзамен', color: 'text-warm' },
                { to: '/trainer', icon: Target, label: 'Банк заданий', color: 'text-success' },
                { to: '/criteria', icon: Shield, label: 'Критерии ФИПИ', color: 'text-accent' },
              ].map(link => (
                <Link key={link.to} to={link.to}>
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-border-default hover:border-primary/30 hover:bg-primary/[0.02] transition-all group cursor-pointer">
                    <div className={cn('w-9 h-9 rounded-xl bg-bg-base flex items-center justify-center', link.color)}>
                      <link.icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors flex-1">{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-text-tertiary group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Logout */}
        {useUIStore.getState().isAuthenticated && (
          <motion.div variants={fadeIn}>
            <Button variant="danger" className="w-full" onClick={logout}>
              <LogOut className="w-4 h-4" /> Выйти из аккаунта
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
