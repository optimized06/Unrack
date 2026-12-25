import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

export function LaunchReveal() {
  const [visible, setVisible] = useState(() => sessionStorage.getItem('unrack-launch-seen') !== '1')
  const reduce = useReducedMotion()
  useEffect(() => { if (visible) { const timer = window.setTimeout(() => { sessionStorage.setItem('unrack-launch-seen', '1'); setVisible(false) }, reduce ? 180 : 1250); return () => window.clearTimeout(timer) } }, [reduce, visible])
  return <AnimatePresence>{visible && <motion.div className="launch-reveal" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .28 }} aria-hidden="true"><motion.img className="launch-mark" src="/icons/unrack-momentum-transparent.svg" alt="" initial={{ opacity: 0, scale: .82, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: reduce ? 0 : .42, ease: [0.22, 1, .36, 1] }} /><div className="launch-wordmark">{'UNRACK'.split('').map((letter, index) => <motion.span key={letter} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: reduce ? 0 : index * .055, duration: reduce ? 0 : .5, ease: [0.22, 1, .36, 1] }}>{letter}</motion.span>)}</div><motion.div className="launch-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: reduce ? 0 : .34, duration: .45 }} /></motion.div>}</AnimatePresence>
}
