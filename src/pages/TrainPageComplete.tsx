/* eslint-disable react-hooks/purity */
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AppNavigation } from '../components/AppNavigation'
import { TrainingSpaceSwitch } from '../components/TrainingSpaceSwitch'
import { auth } from '../auth/localAuth'
import { homeProgram } from '../data/homePrograms'
import { ExerciseMedia } from '../components/ExerciseMedia'
import { db, seedExercises, seedPrograms, type Exercise, type TrainingGoal, type WorkoutProgram, type LoggedSet, type WorkoutSession } from '../data/db'
import { latestCompletedExerciseSessions } from '../data/exerciseHistory'

const goals: TrainingGoal[] = ['Build muscle','Gain weight','Lose weight','Build strength','General fitness']
const muscleGroups = ['All','Chest','Back','Shoulders','Biceps','Triceps','Quadriceps','Hamstrings','Glutes','Core']

type ExerciseSetting = { exerciseId: string; sets: number; reps: string; restSeconds: number }

export function TrainPageComplete() {
  const navigate = useNavigate()
  const location = useLocation()
  const [goal, setGoal] = useState<TrainingGoal>('General fitness')
  const [programs, setPrograms] = useState<WorkoutProgram[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [planId, setPlanId] = useState('')
  const [dayIndex, setDayIndex] = useState(0)
  const [settings, setSettings] = useState<ExerciseSetting[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [muscle, setMuscle] = useState('All')
  const [saved, setSaved] = useState(false)
  const [editing, setEditing] = useState(false)
  const started = false
  const [replacementId, setReplacementId] = useState<string | null>(null)
  const [exerciseHistory, setExerciseHistory] = useState<Map<string, { sets: LoggedSet[]; reps: number }>>(new Map())
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  useEffect(() => {
    if (location.pathname !== '/train') return
    void auth.restore().then(profile => {
      if (profile && profile !== 'guest' && profile.onboarding.environment === 'Home') navigate('/train/home', { replace: true })
    })
  }, [location.pathname, navigate])

  useEffect(() => {
    let active = true
    Promise.all([seedPrograms(), seedExercises()]).then(async () => {
      const [allPrograms, allExercises, plan] = await Promise.all([db.programs.toArray(), db.exercises.toArray(), db.plans.get('selected')])
      if (!active) return
      setPrograms(allPrograms)
      setExercises(allExercises)
      const [sessions, loggedSets] = await Promise.all([db.sessions.toArray(), db.loggedSets.toArray()])
      setExerciseHistory(new Map([...latestCompletedExerciseSessions(sessions as WorkoutSession[], loggedSets)].map(([id, item]) => [id, { sets: item.sets, reps: item.reps }])))
      setPlanId(plan?.programId ?? allPrograms[0]?.id ?? '')
      if (plan) setGoal(plan.goal)
    })
    return () => { active = false }
  }, [])

  const program = programs.find(item => item.id === planId) ?? programs[0]
  const day = program?.days[dayIndex]
  const routineId = program ? `routine-${program.id}-${dayIndex}` : ''

  const defaultSettings = useMemo(() => {
    if (!day || !exercises.length) return []
    return day.exercises.map((item) => {
      const exercise = exercises.find(entry => entry.name === item.name)
      return exercise ? { exerciseId: exercise.id, sets: item.sets, reps: /sec/i.test(item.reps) ? item.reps : item.reps.replace(/[^0-9–-]/g,''), restSeconds: Number.parseInt(item.rest.replace(/[^0-9]/g,''), 10) || 90 } : null
    }).filter((item): item is ExerciseSetting => Boolean(item))
  }, [day, exercises])

  useEffect(() => {
    if (!routineId || settings.length) return
    db.routines.get(routineId).then(routine => {
      if (routine?.exerciseSettings?.length) setSettings(routine.exerciseSettings)
      else setSettings(defaultSettings)
    })
  }, [routineId, defaultSettings, settings.length])

  const openDay = async (index: number) => {
    setDayIndex(index)
    setSettings([])
    if (!program) return
    const routine = await db.routines.get(`routine-${program.id}-${index}`)
    setSettings(routine?.exerciseSettings?.length ? routine.exerciseSettings : [])
  }

  const selectProgram = async (next: WorkoutProgram) => {
    setPlanId(next.id)
    setDayIndex(0)
    setSettings([])
    await db.plans.put({ id: 'selected', goal, programId: next.id, updatedAt: Date.now() })
  }

  const selectedIds = settings.map(item => item.exerciseId)
  const selectedExercises = selectedIds.map(id => exercises.find(item => item.id === id)).filter((item): item is Exercise => Boolean(item))
  const filtered = exercises.filter(item => item.name.toLowerCase().includes(search.toLowerCase()) && (muscle === 'All' || item.primaryMuscle === muscle || (muscle === 'Arms' && ['Biceps','Triceps','Forearms'].includes(item.primaryMuscle))))

  const toggleExercise = (exercise: Exercise) => {
    if (replacementId) {
      setSettings(previous => { const replaced = previous.find(item => item.exerciseId === replacementId); if (!replaced) return previous; if (previous.some(item => item.exerciseId === exercise.id && item.exerciseId !== replacementId)) return previous.filter(item => item.exerciseId !== replacementId); return previous.map(item => item.exerciseId === replacementId ? { exerciseId: exercise.id, sets: item.sets, reps: item.reps, restSeconds: item.restSeconds } : item) })
      setReplacementId(null)
      setPickerOpen(false)
      return
    }
    setSettings(previous => previous.some(item => item.exerciseId === exercise.id)
      ? previous.filter(item => item.exerciseId !== exercise.id)
      : [...previous, { exerciseId: exercise.id, sets: 3, reps: '8–12', restSeconds: 90 }])
  }

  const updateSetting = (exerciseId: string, patch: Partial<ExerciseSetting>) => {
    setSettings(previous => previous.map(item => item.exerciseId === exerciseId ? { ...item, ...patch } : item))
  }

  const save = async () => {
    if (!program || !day) return
    const now = Date.now()
    await db.routines.put({ id: routineId, name: day.name, programId: program.id, dayIndex, exerciseIds: selectedIds, exerciseSettings: settings, createdAt: now, updatedAt: now })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1600)
  }

  const start = async () => {
    await save()
    const sessionId = crypto.randomUUID()
    const now = Date.now()
    await db.sessions.put({ id: sessionId, startedAt: now, routineId })
    await db.activeSessions.put({ id: 'active', sessionId, startedAt: now, updatedAt: now })
    navigate(`/workout/${sessionId}`)
  }

  if (location.pathname === '/train') return <div className="app-page"><header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">TRAIN / 01</span></header><main className="train-content goal-step"><p className="eyebrow">STEP 01 / YOUR DIRECTION</p><h1>What are you<br /><em>training for?</em></h1><TrainingSpaceSwitch home={false} /><p className="goal-step-intro">Choose the focus for your program. You can change it later.</p><button className="start-workout quick-start" onClick={() => navigate("/train/programs")}>Quick Start <span>↗</span></button><div className="goal-grid">{goals.map(item => <button key={item} className={goal === item ? 'goal-option is-selected' : 'goal-option'} onClick={async () => { setGoal(item); await db.plans.put({ id:'selected', goal:item, programId:planId, updatedAt:Date.now() }); navigate('/train/programs') }}>{item}<span>↗</span></button>)}</div></main><AppNavigation />{selectedExercise && <motion.div className="detail-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedExercise(null)}><motion.section className="detail-sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 360, damping: 32 }} onClick={event => event.stopPropagation()}><div className="sheet-handle" /><ExerciseMedia name={selectedExercise.name} primaryMuscle={selectedExercise.primaryMuscle} exerciseId={selectedExercise.id} detail /><p className="eyebrow">{selectedExercise.primaryMuscle} / {selectedExercise.category}</p><div className="detail-top"><h2>{selectedExercise.name}</h2><button className="close-button" onClick={() => setSelectedExercise(null)}>×</button></div><p className="detail-meta">{selectedExercise.equipment} · {selectedExercise.trackingType}</p><h3>How to perform</h3><ol>{selectedExercise.instructions.map(step => <li key={step}>{step}</li>)}</ol></motion.section></motion.div>}</div>

  return <div className="app-page"><header className="app-header"><span className="app-wordmark">UNRACK</span><span className="app-date">TRAIN / 02</span><button className="avatar-button" aria-label="Open profile">J</button></header><main className="train-content"><p className="eyebrow">TRAINING ROOM</p><h1>Shape the<br /><em>work.</em></h1><TrainingSpaceSwitch home={homeProgram(program)} /><section className="goal-section goal-summary"><div><p className="eyebrow">YOUR DIRECTION</p><strong>{goal}</strong></div><button type="button" onClick={() => navigate('/train')}>Change goal ↗</button></section><section className="program-heading"><div><p className="eyebrow">YOUR PROGRAM</p><h2>{program?.name ?? 'Choose a program'}</h2></div><span>{program?.daysPerWeek ?? 0} days / week</span></section><button className="start-workout start-today-button" onClick={start}>Start today&apos;s workout <span>↗</span></button><div className="program-switcher">{programs.filter(item => item.goals.includes(goal) && homeProgram(item) === homeProgram(program)).map(item => <button key={item.id} className={item.id === planId ? 'program-switch is-active' : 'program-switch'} onClick={() => selectProgram(item)}>{item.name}<small>{item.experience} · {item.daysPerWeek} days</small></button>)}</div>{program && <section className={editing ? "day-editor is-editing" : "day-editor"}><div className="day-tabs">{program.days.map((item, index) => <button key={item.name} className={index === dayIndex ? 'is-active' : ''} onClick={() => openDay(index)}>{String(index + 1).padStart(2,'0')}<small>{item.name}</small></button>)}</div><div className="editor-head"><div><p className="eyebrow">{day?.focus}</p><h2>{day?.name}</h2></div><button className="edit-workout-button" onClick={() => setEditing(value => !value)}>{editing ? "Done" : "Edit"}</button><button className="add-exercise-button" onClick={() => { setSearch(''); setMuscle('All'); setPickerOpen(true) }}>Add exercise <span>+</span></button></div><div className="routine-list">{selectedExercises.map((exercise, index) => { const setting = settings[index]; return <motion.div layout className="routine-row" key={exercise.id}><ExerciseMedia name={exercise.name} primaryMuscle={exercise.primaryMuscle} /><div className="routine-row-copy"><button type="button" className="exercise-name-button" onClick={() => setSelectedExercise(exercise)}><strong>{exercise.name}</strong><span aria-hidden="true">↗</span></button><small>{exercise.primaryMuscle} · {exercise.equipment}</small>{exerciseHistory.get(exercise.id) && <div className="exercise-history"><span>LAST COMPLETED</span><strong>{exerciseHistory.get(exercise.id)!.sets.length} sets · {exerciseHistory.get(exercise.id)!.reps} reps</strong><small>{exerciseHistory.get(exercise.id)!.sets.map(item => `${item.weight ?? 0} kg × ${item.reps ?? 0}`).join(" · ")}</small></div>}<div className="routine-fields"><label>Sets<input type="number" min="1" max="20" value={setting?.sets ?? 3} onChange={event => updateSetting(exercise.id,{ sets: Math.max(1, Number(event.target.value)) })} /></label><label>Reps<input value={setting?.reps ?? '8–12'} onChange={event => updateSetting(exercise.id,{ reps: event.target.value })} /></label><label>Rest<input type="number" min="0" step="15" value={setting?.restSeconds ?? 90} onChange={event => updateSetting(exercise.id,{ restSeconds: Math.max(0, Number(event.target.value)) })} /><span>SEC</span></label></div></div><div className="routine-actions"><button aria-label={`Replace ${exercise.name}`} onClick={() => { setReplacementId(exercise.id); setSearch(''); setMuscle('All'); setPickerOpen(true) }}>↻</button><button aria-label={`Remove ${exercise.name}`} onClick={() => toggleExercise(exercise)}>×</button></div></motion.div> })}</div>{selectedExercises.length === 0 && <div className="library-empty"><strong>No exercises selected.</strong><span>Use Add exercise to build this training day.</span></div>}<div className="workout-actions"><button className="start-workout" onClick={start}>Start workout <span>↗</span></button></div></section>}</main><AppNavigation />{selectedExercise && <motion.div className="detail-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedExercise(null)}><motion.section className="detail-sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 360, damping: 32 }} onClick={event => event.stopPropagation()}><div className="sheet-handle" /><ExerciseMedia name={selectedExercise.name} primaryMuscle={selectedExercise.primaryMuscle} exerciseId={selectedExercise.id} detail /><p className="eyebrow">{selectedExercise.primaryMuscle} / {selectedExercise.category}</p><div className="detail-top"><h2>{selectedExercise.name}</h2><button className="close-button" onClick={() => setSelectedExercise(null)}>×</button></div><p className="detail-meta">{selectedExercise.equipment} · {selectedExercise.trackingType}</p><h3>How to perform</h3><ol>{selectedExercise.instructions.map(step => <li key={step}>{step}</li>)}</ol></motion.section></motion.div>}<AnimatePresence>{pickerOpen && <motion.div className="exercise-picker-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPickerOpen(false)}><motion.section className="exercise-picker-sheet" role="dialog" aria-modal="true" aria-label="Exercise picker" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type:'spring', stiffness:360, damping:34 }} onClick={event => event.stopPropagation()}><div className="exercise-picker-head"><div><p className="eyebrow">MOVEMENT LIBRARY</p><h2>{replacementId ? "Choose a replacement" : "Add exercises"}</h2></div><button className="picker-close" aria-label="Close exercise picker" onClick={() => setPickerOpen(false)}>×</button></div><label className="picker-search">SEARCH<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name or muscle" /></label><div className="picker-muscles">{muscleGroups.map(group => <button key={group} className={muscle === group ? 'is-active' : ''} onClick={() => setMuscle(group)}>{group}</button>)}</div><div className="picker-list">{filtered.map(exercise => { const selected = selectedIds.includes(exercise.id); return <button key={exercise.id} className={selected ? 'picker-exercise is-selected' : 'picker-exercise'} onClick={() => toggleExercise(exercise)}><ExerciseMedia name={exercise.name} primaryMuscle={exercise.primaryMuscle} /><span><strong>{exercise.name}</strong><small>{exercise.primaryMuscle} · {exercise.equipment}</small></span><i aria-label={selected ? 'Selected' : 'Not selected'}>{selected ? '✓' : '+'}</i></button> })}</div><div className="picker-confirm"><span>{selectedIds.length} selected</span><button onClick={() => setPickerOpen(false)}>{replacementId ? "Use exercise" : `Add ${selectedIds.length} exercises`}</button></div></motion.section></motion.div>}</AnimatePresence>{(saved || started) && <motion.div className="workout-toast" initial={{ opacity:0,y:12 }} animate={{ opacity:1,y:0 }} role="status">{started ? 'Workout started' : 'Workout saved'}</motion.div>}</div>
}
