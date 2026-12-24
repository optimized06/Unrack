import { db, type LoggedSet, type WorkoutSession } from '../data/db'

export const shareCategories = ['workout', 'week', 'month', 'exercise', 'records', 'bodyweight'] as const
export type ShareCategory = typeof shareCategories[number]
export const categoryLabels: Record<ShareCategory, string> = {
  workout: "Today's workout", week: 'Weekly recap', month: 'Monthly recap',
  exercise: 'Exercise progress', records: 'Personal records', bodyweight: 'Bodyweight progress',
}
export type Metric = { id: string; label: string; value: string }
export type PosterData = { category?: ShareCategory; title: string; subtitle: string; date: string; metrics: Metric[]; chart: number[]; chartLabel: string; empty?: string }
const number = (n: number) => Math.round(n * 10) / 10
const format = (n: number) => number(n).toLocaleString()
const date = (n: number) => new Date(n).toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' })
const metric = (id: string, label: string, value: string): Metric => ({ id, label, value })
const kg = (weight: number, unit: 'kg' | 'lb') => unit === 'lb' ? weight * 0.45359237 : weight

export async function loadPosterData(category: ShareCategory, sessionId?: string, exerciseId?: string): Promise<{ data: PosterData; exercises: Array<{id:string; name:string}>; sessions:Array<{id:string; name:string}> }> {
  const [sessions, sets, exercises, weights] = await Promise.all([
    db.sessions.toArray(), db.loggedSets.toArray(), db.exercises.toArray(), db.bodyweight.toArray(),
  ])
  const completed = sessions.filter((s): s is WorkoutSession & { completedAt: number } => Boolean(s.completedAt))
    .sort((a,b) => a.completedAt - b.completedAt)
  const sessionIds = new Set(completed.map(s => s.id))
  const logged = sets.filter(s => s.completed && sessionIds.has(s.sessionId))
  const exerciseMap = new Map(exercises.map(e => [e.id, e]))
  const volume = (items: LoggedSet[]) => items.reduce((sum, s) => sum +
    (exerciseMap.get(s.exerciseId)?.trackingType === 'weight-reps' && (s.weight ?? 0) > 0 && (s.reps ?? 0) > 0
      ? s.weight! * s.reps! : 0), 0)
  const records: Array<{ sessionId:string; exerciseId:string; weight:number }> = []
  const best = new Map<string, number>()
  for (const session of completed) {
    const sessionBest = new Map<string, number>()
    for (const s of logged.filter(item => item.sessionId === session.id && item.setType !== 'warm-up')) {
      if (exerciseMap.get(s.exerciseId)?.trackingType !== 'weight-reps' || !s.weight || !s.reps || s.reps <= 0) continue
      sessionBest.set(s.exerciseId, Math.max(sessionBest.get(s.exerciseId) ?? 0, s.weight))
    }
    for (const [id, weight] of sessionBest) {
      const previous = best.get(id)
      if (previous && weight > previous) records.push({ sessionId:session.id, exerciseId:id, weight })
      best.set(id, Math.max(previous ?? 0, weight))
    }
  }
  const performed = exercises.filter(e => logged.some(s => s.exerciseId === e.id)).sort((a,b) => a.name.localeCompare(b.name))
  const choices = performed.map(e => ({ id:e.id, name:e.name }))
  const now = Date.now()
  const empty = (title: string, message: string): PosterData => ({ title, subtitle:categoryLabels[category], date:date(now), metrics:[], chart:[], chartLabel:'', empty:message })
  let data: PosterData
  if (category === 'bodyweight') {
    const entries = [...weights].sort((a,b) => a.recordedAt - b.recordedAt)
    if (!entries.length) data = empty('Bodyweight progress', 'Log a weigh-in in Profile to create a poster.')
    else {
      const values = entries.map(w => kg(w.weight, w.unit))
      const first = values[0], last = values[values.length - 1], change = last - first
      data = { title:'Bodyweight progress', subtitle:'Bodyweight timeline', date:date(entries[entries.length - 1].recordedAt),
        metrics:[metric('start','Starting weight', `${format(first)} kg`), metric('current','Current weight', `${format(last)} kg`),
          ...(values.length > 1 ? [metric('change','Change', `${change > 0 ? '+' : ''}${format(change)} kg`)] : [])],
        chart:values.length > 1 ? values : [], chartLabel:'Recorded weight · kg' }
    }
  } else if (category === 'exercise' || category === 'records') {
    const selected = performed.find(e => e.id === exerciseId) ?? performed[0]
    if (category === 'records') {
      const latest = records.filter(r => !exerciseId || r.exerciseId === exerciseId).at(-1)
      if (!latest) data = empty('Personal records', 'A new best requires a previous working weight to compare.')
      else data = { title:exerciseMap.get(latest.exerciseId)?.name ?? 'Personal record', subtitle:'Personal record',
        date:date(completed.find(s => s.id === latest.sessionId)!.completedAt),
        metrics:[metric('best','New working best', `${format(latest.weight)} kg`), metric('records','Records logged',format(records.length))],
        chart:[], chartLabel:'' }
    } else if (!selected) data = empty('Exercise progress', 'Complete an exercise to create a progress poster.')
    else {
      const history = completed.flatMap(session => {
        const relevant = logged.filter(s => s.sessionId === session.id && s.exerciseId === selected.id)
        if (!relevant.length) return []
        const value = selected.trackingType === 'weight-reps'
          ? Math.max(0, ...relevant.filter(s => s.setType !== 'warm-up').map(s => s.weight ?? 0))
          : selected.trackingType === 'time' ? relevant.reduce((n,s) => n + (s.durationSeconds ?? 0), 0)
          : relevant.reduce((n,s) => n + (s.reps ?? 0), 0)
        return [{ value, date:session.completedAt }]
      }).filter(p => p.value > 0)
      const unit = selected.trackingType === 'weight-reps' ? 'kg' : selected.trackingType === 'time' ? 'sec' : 'reps'
      const last = history.at(-1)?.value, previous = history.at(-2)?.value
      data = { title:selected.name, subtitle:'Exercise progress', date:date(history.at(-1)?.date ?? now),
        metrics: last === undefined ? [] : [metric('current','Latest', `${format(last)} ${unit}`),
          metric('best','Personal best', `${format(Math.max(...history.map(h => h.value)))} ${unit}`),
          ...(previous !== undefined ? [metric('previous','Previous', `${format(previous)} ${unit}`),
            metric('change','Change', `${last > previous ? '+' : ''}${format((last - previous) / previous * 100)}%`)] : [])],
        chart:history.length > 1 ? history.map(h => h.value) : [], chartLabel:`Recorded ${unit} by session`,
        ...(!history.length ? { empty:'No comparable performance has been logged yet.' } : {}) }
    }
  } else {
    const start = new Date(now)
    if (category === 'week') { start.setHours(0,0,0,0); start.setDate(start.getDate() - (start.getDay() + 6) % 7) }
    else if (category === 'month') { start.setDate(1); start.setHours(0,0,0,0) }
    else start.setHours(0,0,0,0)
    const selection = category === 'workout' && sessionId
      ? completed.filter(s => s.id === sessionId)
      : completed.filter(s => s.completedAt >= start.getTime() && s.completedAt <= now)
        .slice(category === 'workout' ? -1 : 0)
    if (!selection.length) data = empty(categoryLabels[category], 'No completed workouts in this period. Choose another category or complete a workout.')
    else {
      const ids = new Set(selection.map(s => s.id))
      const relevant = logged.filter(s => ids.has(s.sessionId))
      const totalVolume = volume(relevant)
      const reps = relevant.reduce((n,s) => n + (s.reps ?? 0), 0)
      const seconds = relevant.reduce((n,s) => n + (s.durationSeconds ?? 0), 0)
      const minutes = Math.max(0, Math.round(selection.reduce((n,s) => n + (s.completedAt - s.startedAt), 0) / 60000))
      const count = records.filter(r => ids.has(r.sessionId)).length
      const routine = selection[0].routineId ? await db.routines.get(selection[0].routineId) : undefined
      const metrics = [
        ...(category !== 'workout' ? [metric('workouts','Workouts',format(selection.length))] : []),
        ...(totalVolume > 0 ? [metric('volume','Training volume', `${format(totalVolume)} kg`)] : []),
        metric('duration','Duration', `${minutes} min`),
        ...(category === 'workout' ? [metric('exercises','Exercises',format(new Set(relevant.map(s => s.exerciseId)).size))] : []),
        metric('sets','Completed sets',format(relevant.length)),
        ...(reps > 0 ? [metric('reps','Repetitions',format(reps))] : []),
        ...(seconds > 0 ? [metric('holds','Timed work',`${format(seconds)} sec`)] : []),
        ...(count > 0 ? [metric('records','Personal records',format(count))] : []),
      ]
      data = { title:category === 'workout' ? routine?.name ?? 'Training session' : categoryLabels[category],
        subtitle:categoryLabels[category], date:date(selection[selection.length - 1].completedAt), metrics,
        chart:selection.length > 1 ? selection.map(s => volume(logged.filter(l => l.sessionId === s.id))) : [],
        chartLabel:'Session volume · kg' }
      if (!totalVolume) { data.chart = []; data.chartLabel = '' }
    }
  }
  const routines = await db.routines.toArray()
  return { data:{...data,category}, exercises:choices, sessions:[...completed].reverse().map(s => ({
    id:s.id, name:`${s.routineId ? routines.find(r => r.id === s.routineId)?.name ?? 'Training session' : 'Training session'} · ${date(s.completedAt)}`,
  })) }
}
