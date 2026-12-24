import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { db, seedPrograms } from '../data/db'
import { homeProgram } from '../data/homePrograms'
export function TrainingSpaceSwitch({ home }: { home: boolean }) {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  return <div className="training-space-switch" role="group" aria-label="Training space">
    {(['Gym','Home'] as const).map(space => <button key={space} aria-pressed={home === (space === 'Home')}
      onClick={() => {
        if (space === 'Home') { navigate('/train/home'); return }
        if (!home) { navigate('/train/programs'); return }
        void (async () => {
          await seedPrograms()
          const plan = await db.plans.get('selected')
          const gym = (await db.programs.toArray()).find(p => !homeProgram(p) && (!plan || p.goals.includes(plan.goal)))
          if (gym) await db.plans.put({ id: 'selected', goal: plan?.goal ?? 'General fitness', programId: gym.id, updatedAt: Date.now() })
          navigate('/train/programs')
        })()
      }}>
      {home === (space === 'Home') && <motion.span className="space-indicator" layoutId="training-space" transition={{ duration: reduce ? 0 : .18 }} />}
      <span>{space}</span>
    </button>)}
  </div>
}
