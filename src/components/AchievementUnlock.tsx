import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Share2, X } from 'lucide-react'
import { AchievementArtwork, type Achievement } from '../data/achievementRegistry'

export function AchievementUnlock({ achievement, stats, onContinue, onShare }: { achievement: Achievement | null; stats: string; onContinue: () => void; onShare: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null); const reduce = useReducedMotion()
  useEffect(() => { if (!achievement) return; closeRef.current?.focus(); const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onContinue() }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key) }, [achievement, onContinue])
  return <AnimatePresence>{achievement && <motion.div className="achievement-unlock-backdrop" role="presentation" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}><motion.section className="achievement-unlock" role="dialog" aria-modal="true" aria-labelledby="achievement-title" initial={{ opacity:0, y:24, scale:.96 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:18 }} transition={{ duration: reduce ? .01 : .55 }}><button ref={closeRef} className="achievement-unlock-close" onClick={onContinue} aria-label="Close achievement"><X size={18}/></button><p className="eyebrow">ACHIEVEMENT UNLOCKED</p><div className="achievement-unlock-art"><motion.div animate={reduce ? {} : { rotateY:[-12,0] }} transition={{ duration:1.2 }}>{<AchievementArtwork achievement={achievement}/>}</motion.div></div><p className="achievement-rarity">{achievement.rarity}</p><h2 id="achievement-title">{achievement.title}</h2><p>{achievement.detail}. {achievement.requirement}.</p><strong className="achievement-unlock-stats">{stats}</strong><div className="achievement-unlock-actions"><button onClick={onShare}><Share2 size={16}/> Share Achievement</button><button className="unlock-continue" onClick={onContinue}>Continue</button></div></motion.section></motion.div>}</AnimatePresence>
}
