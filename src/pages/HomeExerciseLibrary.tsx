import { useAppReducedMotion as useReducedMotion } from '../motionPreference'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AppNavigation } from '../components/AppNavigation'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { db, seedExercises, type Exercise } from '../data/db'
import { homePrograms } from '../data/homePrograms'

const homeNames = new Set(homePrograms.flatMap(p => p.days.flatMap(day => day.exercises.map(e => e.name))))
export function HomeExerciseLibrary() {
  const [items, setItems] = useState<Exercise[]>([])
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<Exercise | null>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    void seedExercises().then(async () => setItems((await db.exercises.toArray()).filter(e => homeNames.has(e.name)).sort((a,b) => a.name.localeCompare(b.name))))
  }, [])
  useEffect(() => {
    if (!selected) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [selected])
  const visible = items.filter(e => filter === 'All' || e.equipment === filter || (filter === 'Core' && e.primaryMuscle === 'Core'))
  return <div className="app-page">
    <header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">LIBRARY / HOME</span></header>
    <main className="library-content">
      <Link className="ticket-view-all" to="/library">← Movement library</Link>
      <p className="eyebrow">HOME MOVEMENT LIBRARY</p><h1>Home<br /><em>exercises.</em></h1>
      <div className="picker-muscles" role="group" aria-label="Filter home exercises">
        {['All','Bodyweight','Dumbbell','Band','Core'].map(f => <button key={f} className={filter === f ? 'is-active' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className="exercise-card-grid">{visible.map(e => <article className="exercise-card" key={e.id}>
        <button className="exercise-card-open" onClick={() => setSelected(e)}>
          <ExerciseMedia exerciseId={e.id} name={e.name} primaryMuscle={e.primaryMuscle} />
          <span className="exercise-card-copy"><strong>{e.name}</strong><small>{e.primaryMuscle} · {e.equipment}</small></span>
        </button>
      </article>)}</div>
    </main>
    <AppNavigation />
    <AnimatePresence>{selected && <motion.div className="detail-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}>
      <motion.section className="detail-sheet" role="dialog" aria-modal="true" aria-label={selected.name}
        initial={{ y: reduce ? 0 : '100%' }} animate={{ y: 0 }} exit={{ y: reduce ? 0 : '100%' }}
        transition={{ duration: .22 }} onClick={event => event.stopPropagation()}>
        <div className="sheet-handle" />
        <ExerciseMedia exerciseId={selected.id} name={selected.name} primaryMuscle={selected.primaryMuscle} detail />
        <div className="detail-top"><h2>{selected.name}</h2><button className="close-button" aria-label="Close exercise" onClick={() => setSelected(null)}>×</button></div>
        <p className="detail-meta">{selected.primaryMuscle} · {selected.equipment}</p>
        <h3>How to perform</h3><ol>{selected.instructions.map(s => <li key={s}>{s}</li>)}</ol>
        <h3>Watch for</h3><ul>{selected.commonMistakes.map(s => <li key={s}>{s}</li>)}</ul>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </div>
}
