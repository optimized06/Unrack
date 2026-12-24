import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppNavigation } from '../components/AppNavigation'
import { TrainingSpaceSwitch } from '../components/TrainingSpaceSwitch'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { auth } from '../auth/localAuth'
import { db, seedExercises, seedPrograms, type Exercise } from '../data/db'
import { availableAtHome, homeCategories, homePrograms, type HomeCategory } from '../data/homePrograms'

const descriptions: Record<HomeCategory, string> = {
  'Zero Equipment': 'Bodyweight strength for any space.',
  'Dumbbell Only': 'Progressive strength with a pair of weights.',
  'Resistance Bands': 'Portable resistance for full-body sessions.',
  'Core & Abs': 'Controlled trunk strength and stability.',
  'Conditioning & Cardio': 'Timed circuits to build your engine.',
  'Mobility & Recovery': 'Short sessions for comfortable range of motion.',
}
export function HomeWorkoutsPage() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [equipment, setEquipment] = useState<string[]>([])
  const [category, setCategory] = useState<HomeCategory | null>(null)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  useEffect(() => {
    void auth.restore().then(p => {
      if (p && p !== 'guest') { setEquipment(p.onboarding.homeEquipment ?? []); setOnlyAvailable(Boolean(p.onboarding.homeEquipment?.length)) }
    })
    void Promise.all([seedPrograms(), seedExercises()]).then(async () => setExercises(await db.exercises.toArray()))
  }, [])
  const choose = async (id: string, timestamp: number) => {
    await seedPrograms()
    const plan = await db.plans.get('selected')
    await db.plans.put({ id: 'selected', goal: plan?.goal ?? 'General fitness', programId: id, updatedAt: timestamp })
    navigate('/train/programs')
  }
  const matches = homePrograms.filter(p => (!category || p.homeCategory === category ||
    (category === 'Conditioning & Cardio' && p.id === 'home-core')) && (!onlyAvailable || availableAtHome(p, equipment)))
  return <div className="app-page"><header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">TRAIN / HOME</span></header>
    <main className="train-content home-workouts">
      <p className="eyebrow">TRAINING ROOM</p><h1>Home<br /><em>workouts.</em></h1>
      <TrainingSpaceSwitch home />
      <section><p className="eyebrow">EXPLORE BY TYPE</p><div className="home-category-grid">
        {homeCategories.map((item, index) => <motion.button key={item} className={category === item ? 'home-category is-active' : 'home-category'}
          aria-pressed={category === item} initial={false} whileTap={reduce ? undefined : { scale: .98 }}
          onClick={() => setCategory(category === item ? null : item)}>
          <span className="eyebrow">{String(index + 1).padStart(2, '0')} / HOME</span><strong>{item}</strong><small>{descriptions[item]}</small>
        </motion.button>)}
      </div></section>
      <section><div className="section-heading"><div><p className="eyebrow">CURATED PROGRAMS</p><h2>{category ?? 'Your options'}</h2></div>
        {category && <button onClick={() => setCategory(null)}>Clear filter</button>}</div>
        <label className="home-filter"><input type="checkbox" checked={onlyAvailable} onChange={e => setOnlyAvailable(e.target.checked)} /> Match my available equipment</label>
        {matches.length === 0 && <p>No programs match this selection. Adjust your filters to see more.</p>}
        <div className="home-program-grid">{matches.map(p => {
          const first = exercises.find(e => e.name === p.days[0]?.exercises[0]?.name)
          return <article className="home-program-card" key={p.id}>
            {first && <ExerciseMedia name={first.name} exerciseId={first.id} primaryMuscle={first.primaryMuscle} />}
            <div><p className="eyebrow">{p.homeCategory}</p><h3>{p.name}</h3><p>{p.durationMinutes} min · {p.daysPerWeek} days · {p.experience}</p>
              <small>{p.requirements.join(' · ')} · {p.homeCategory === 'Mobility & Recovery' ? 'Core / mobility' : 'Full body or split'}</small>
              <button className="auth-primary" onClick={() => void choose(p.id, Date.now())}>Open program ↗</button></div>
          </article>
        })}</div>
      </section>
    </main><AppNavigation /></div>
}
